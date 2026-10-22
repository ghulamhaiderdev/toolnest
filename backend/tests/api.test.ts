import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';

const config = loadConfig({ NODE_ENV: 'test', CORS_ORIGINS: 'https://allowed.example' } as NodeJS.ProcessEnv);
const valid = { name: 'Ali', email: 'ali@example.com', message: 'Hello, this is a test message.' };

function makeApp(store = { save: vi.fn().mockResolvedValue(undefined) }, contactLimit?: number) {
  return { app: createApp(config, { store, contactLimit }), store };
}

describe('GET /api/v1/health', () => {
  it('returns ok', async () => {
    const { app } = makeApp();
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
  it('sets security headers and hides x-powered-by', async () => {
    const { app } = makeApp();
    const res = await request(app).get('/api/v1/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});

describe('unknown routes', () => {
  it('return a JSON 404', async () => {
    const { app } = makeApp();
    const res = await request(app).get('/api/v1/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('not_found');
  });
});

describe('POST /api/v1/contact', () => {
  it('saves a valid message', async () => {
    const { app, store } = makeApp();
    const res = await request(app).post('/api/v1/contact').send(valid);
    expect(res.status).toBe(201);
    expect(store.save).toHaveBeenCalledWith(valid);
  });
  it('rejects invalid fields with details', async () => {
    const { app, store } = makeApp();
    const res = await request(app).post('/api/v1/contact').send({ name: '', email: 'nope', message: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('validation_error');
    expect(res.body.error.fields.length).toBe(3);
    expect(store.save).not.toHaveBeenCalled();
  });
  it('silently drops honeypot submissions', async () => {
    const { app, store } = makeApp();
    const res = await request(app).post('/api/v1/contact').send({ ...valid, website: 'http://spam.example' });
    expect(res.status).toBe(201);
    expect(store.save).not.toHaveBeenCalled();
  });
  it('answers 503 when no store is configured', async () => {
    const app = createApp(config, { store: null });
    const res = await request(app).post('/api/v1/contact').send(valid);
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('contact_not_configured');
  });
  it('answers 500 without leaking details when saving fails', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { app } = makeApp({ save: vi.fn().mockRejectedValue(new Error('db password is hunter2')) });
    const res = await request(app).post('/api/v1/contact').send(valid);
    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toContain('hunter2');
    spy.mockRestore();
  });
  it('rejects malformed JSON and oversized bodies', async () => {
    const { app } = makeApp();
    const bad = await request(app).post('/api/v1/contact').set('Content-Type', 'application/json').send('{"name":');
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('invalid_json');
    const big = await request(app).post('/api/v1/contact').send({ ...valid, message: 'x'.repeat(20_000) });
    expect(big.status).toBe(413);
  });
  it('rate limits repeated submissions', async () => {
    const { app } = makeApp(undefined, 2);
    await request(app).post('/api/v1/contact').send(valid);
    await request(app).post('/api/v1/contact').send(valid);
    const res = await request(app).post('/api/v1/contact').send(valid);
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('rate_limited');
  });
});

describe('CORS', () => {
  it('allows listed origins', async () => {
    const { app } = makeApp();
    const res = await request(app).get('/api/v1/health').set('Origin', 'https://allowed.example');
    expect(res.headers['access-control-allow-origin']).toBe('https://allowed.example');
  });
  it('blocks other origins', async () => {
    const { app } = makeApp();
    const res = await request(app).get('/api/v1/health').set('Origin', 'https://evil.example');
    expect(res.status).toBe(403);
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('loadConfig', () => {
  it('rejects an invalid port', () => {
    expect(() => loadConfig({ PORT: '99999' } as NodeJS.ProcessEnv)).toThrow('Invalid environment configuration');
  });
});
