import { describe, expect, it } from 'vitest';
import { decodeBase64, encodeBase64 } from './logic';

describe('encodeBase64', () => {
  it('encodes ASCII', () => {
    const r = encodeBase64('Hello');
    expect(r.ok && r.output).toBe('SGVsbG8=');
  });
  it('encodes Unicode (Urdu) as UTF-8', () => {
    const r = encodeBase64('پاکستان');
    expect(r.ok && r.output).toBe('2b7Yp9qp2LPYqtin2YY=');
  });
  it('encodes emoji', () => {
    const r = encodeBase64('😀');
    expect(r.ok && r.output).toBe('8J+YgA==');
  });
  it('URL-safe output has no + / =', () => {
    const r = encodeBase64('???>>>', true);
    expect(r.ok && /[+/=]/.test(r.output)).toBe(false);
  });
});

describe('decodeBase64', () => {
  it('round-trips Unicode', () => {
    const enc = encodeBase64('Café ☕ پاکستان');
    const dec = enc.ok ? decodeBase64(enc.output) : enc;
    expect(dec.ok && dec.output).toBe('Café ☕ پاکستان');
  });
  it('decodes URL-safe input without padding', () => {
    const enc = encodeBase64('???>>>', true);
    const dec = enc.ok ? decodeBase64(enc.output) : enc;
    expect(dec.ok && dec.output).toBe('???>>>');
  });
  it('ignores whitespace and line breaks', () => {
    const r = decodeBase64('SGVs\nbG8=');
    expect(r.ok && r.output).toBe('Hello');
  });
  it('rejects invalid characters', () => {
    expect(decodeBase64('SGVs*G8=').ok).toBe(false);
  });
  it('rejects impossible length', () => {
    expect(decodeBase64('A').ok).toBe(false);
  });
  it('rejects bytes that are not UTF-8', () => {
    expect(decodeBase64('/w==').ok).toBe(false);
  });
});
