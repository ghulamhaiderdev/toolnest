import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';

const config = loadConfig({ NODE_ENV: 'test', CORS_ORIGINS: 'https://allowed.example' } as NodeJS.ProcessEnv);
const adminConfig = loadConfig({
  NODE_ENV: 'test',
  CORS_ORIGINS: 'https://allowed.example',
  ADMIN_USERNAME: 'admin',
  ADMIN_PASSWORD: 'test-only-admin-password-123',
  ADMIN_SESSION_SECRET: 'test-only-session-secret-with-at-least-32-characters',
} as NodeJS.ProcessEnv);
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
  it('requires both admin secrets and rejects short credentials', () => {
    expect(() => loadConfig({ ADMIN_PASSWORD: 'long-enough-password-123' } as NodeJS.ProcessEnv)).toThrow('Invalid environment configuration');
    expect(() => loadConfig({
      ADMIN_PASSWORD: 'short',
      ADMIN_SESSION_SECRET: 'this-session-secret-is-definitely-long-enough',
    } as NodeJS.ProcessEnv)).toThrow('Invalid environment configuration');
  });
});

describe('admin analytics API', () => {
  const analyticsStore = {
    recordPageView: vi.fn().mockResolvedValue(undefined),
    getToolAnalytics: vi.fn().mockResolvedValue([{
      toolSlug: 'json-formatter',
      totalViews: 12,
      periodViews: 4,
      dailyViews: [{ date: '2026-12-23', views: 4 }],
      sources: [{ domain: 'example.com', views: 2 }],
    }]),
  };
  const app = createApp(adminConfig, { store: null, analyticsStore });

  it('requires an authenticated admin session to read analytics', async () => {
    const res = await request(app).get('/api/v1/admin/analytics').query({ days: 7 });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('admin_unauthorized');
  });

  it('sets a protected session cookie and serves analytics only after login', async () => {
    const agent = request.agent(app);
    const login = await agent
      .post('/api/v1/admin/login')
      .set('Origin', 'https://allowed.example')
      .send({ username: 'admin', password: 'test-only-admin-password-123' });
    expect(login.status).toBe(200);
    expect(login.headers['set-cookie'][0]).toContain('HttpOnly');
    expect(login.headers['set-cookie'][0]).toContain('SameSite=Strict');
    expect(login.headers['set-cookie'][0]).toContain('Path=/api/v1/admin');

    const stats = await agent.get('/api/v1/admin/analytics').query({ days: 7 });
    expect(stats.status).toBe(200);
    expect(stats.body.tools[0].toolSlug).toBe('json-formatter');
    expect(stats.headers['cache-control']).toContain('no-store');
    expect(analyticsStore.getToolAnalytics).toHaveBeenCalledWith(expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/));

    const logout = await agent.post('/api/v1/admin/logout').set('Origin', 'https://allowed.example');
    expect(logout.status).toBe(200);
    const afterLogout = await agent.get('/api/v1/admin/session');
    expect(afterLogout.status).toBe(401);
  });

  it('rejects invalid credentials and cross-origin logins', async () => {
    const wrongPassword = await request(app)
      .post('/api/v1/admin/login')
      .set('Origin', 'https://allowed.example')
      .send({ username: 'admin', password: 'wrong-password' });
    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body.error.message).not.toContain('wrong-password');

    const wrongOrigin = await request(app)
      .post('/api/v1/admin/login')
      .set('Origin', 'https://evil.example')
      .send({ username: 'admin', password: 'test-only-admin-password-123' });
    expect(wrongOrigin.status).toBe(403);
  });

  it('stores only the normalized referrer domain and rate limits page-view events', async () => {
    const eventApp = createApp(adminConfig, { store: null, analyticsStore, analyticsLimit: 1 });
    const first = await request(eventApp).post('/api/v1/analytics/events').send({
      toolSlug: 'json-formatter',
      referrerDomain: 'www.example.com',
    });
    expect(first.status).toBe(202);
    expect(analyticsStore.recordPageView).toHaveBeenCalledWith('json-formatter', 'example.com');
    const limited = await request(eventApp).post('/api/v1/analytics/events').send({ toolSlug: 'word-counter' });
    expect(limited.status).toBe(429);
  });

  it('does not store full referrer URLs supplied as a domain', async () => {
    const isolatedStore = { recordPageView: vi.fn().mockResolvedValue(undefined), getToolAnalytics: vi.fn() };
    const eventApp = createApp(adminConfig, { store: null, analyticsStore: isolatedStore });
    const res = await request(eventApp).post('/api/v1/analytics/events').send({
      toolSlug: 'json-formatter',
      referrerDomain: 'example.com/path?email=visitor@example.com',
    });
    expect(res.status).toBe(202);
    expect(isolatedStore.recordPageView).toHaveBeenCalledWith('json-formatter', 'Direct / unknown');
  });

  it('rejects page events for malformed tool slugs', async () => {
    const res = await request(app).post('/api/v1/analytics/events').send({ toolSlug: 'Not a tool' });
    expect(res.status).toBe(400);
  });
});
