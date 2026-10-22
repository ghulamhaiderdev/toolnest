import { describe, expect, it } from 'vitest';
import { clampSize, contrastRatio, darkOnLight, hasGoodContrast, normalizeHex, validateQrText } from './logic';

describe('validateQrText', () => {
  it('rejects empty text', () => {
    expect(validateQrText('   ')).not.toBeNull();
  });
  it('rejects text over the limit', () => {
    expect(validateQrText('a'.repeat(1001))).not.toBeNull();
  });
  it('accepts normal text', () => {
    expect(validateQrText('https://example.com')).toBeNull();
  });
});

describe('clampSize', () => {
  it('keeps size within limits', () => {
    expect(clampSize(10)).toBe(128);
    expect(clampSize(5000)).toBe(1024);
    expect(clampSize(300.4)).toBe(300);
    expect(clampSize(Number.NaN)).toBe(256);
  });
});

describe('normalizeHex', () => {
  it('expands short hex and lowercases', () => {
    expect(normalizeHex('#ABC')).toBe('#aabbcc');
    expect(normalizeHex('0b7a68')).toBe('#0b7a68');
  });
  it('rejects invalid colours', () => {
    expect(normalizeHex('#12')).toBeNull();
    expect(normalizeHex('zzzzzz')).toBeNull();
  });
});

describe('contrast', () => {
  it('black on white is 21:1', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  });
  it('same colour is 1:1', () => {
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5);
  });
  it('flags low contrast', () => {
    expect(hasGoodContrast('#999999', '#ffffff')).toBe(false);
    expect(hasGoodContrast('#000000', '#ffffff')).toBe(true);
  });
  it('detects dark-on-light', () => {
    expect(darkOnLight('#000000', '#ffffff')).toBe(true);
    expect(darkOnLight('#ffffff', '#000000')).toBe(false);
  });
});
