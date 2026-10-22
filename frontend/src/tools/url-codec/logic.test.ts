import { describe, expect, it } from 'vitest';
import { decodeUrl, encodeUrl } from './logic';

describe('encodeUrl', () => {
  it('encodes a query value', () => {
    const r = encodeUrl('tea & biscuits');
    expect(r.ok && r.output).toBe('tea%20%26%20biscuits');
  });
  it('full URL mode keeps URL structure', () => {
    const r = encodeUrl('https://example.com/a b?x=1&y=2', 'full');
    expect(r.ok && r.output).toBe('https://example.com/a%20b?x=1&y=2');
  });
  it('encodes Unicode as UTF-8', () => {
    const r = encodeUrl('café');
    expect(r.ok && r.output).toBe('caf%C3%A9');
  });
  it('fails on a lone surrogate', () => {
    expect(encodeUrl('\uD800').ok).toBe(false);
  });
});

describe('decodeUrl', () => {
  it('decodes percent sequences', () => {
    const r = decodeUrl('caf%C3%A9');
    expect(r.ok && r.output).toBe('café');
  });
  it('treats + as space only when asked', () => {
    const plain = decodeUrl('a+b');
    const spaced = decodeUrl('a+b', 'component', true);
    expect(plain.ok && plain.output).toBe('a+b');
    expect(spaced.ok && spaced.output).toBe('a b');
  });
  it('reports malformed sequences', () => {
    expect(decodeUrl('%E0%A4%A').ok).toBe(false);
  });
  it('round-trips Urdu text', () => {
    const enc = encodeUrl('پاکستان');
    const dec = enc.ok ? decodeUrl(enc.output) : enc;
    expect(dec.ok && dec.output).toBe('پاکستان');
  });
});
