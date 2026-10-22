import { describe, expect, it } from 'vitest';
import { calculatePercent, parseNumber } from './logic';

describe('parseNumber', () => {
  it('accepts commas and spaces', () => {
    expect(parseNumber('2,400')).toBe(2400);
    expect(parseNumber(' 1 000.5 ')).toBe(1000.5);
  });
  it('rejects text and empty input', () => {
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('1.2.3')).toBeNull();
  });
  it('accepts negatives', () => {
    expect(parseNumber('-5')).toBe(-5);
  });
});

describe('calculatePercent', () => {
  it('X% of Y', () => {
    const r = calculatePercent('percentOf', 15, 2400);
    expect(r.ok && r.value).toBe(360);
  });
  it('X is what % of Y', () => {
    const r = calculatePercent('whatPercent', 25, 200);
    expect(r.ok && r.value).toBe(12.5);
  });
  it('errors when dividing by zero', () => {
    expect(calculatePercent('whatPercent', 5, 0).ok).toBe(false);
  });
  it('percentage change up and down', () => {
    const up = calculatePercent('change', 80, 100);
    const down = calculatePercent('change', 100, 80);
    expect(up.ok && up.value).toBe(25);
    expect(down.ok && down.value).toBe(-20);
    expect(up.ok && up.display).toBe('+25%');
  });
  it('change from 0 is an error', () => {
    expect(calculatePercent('change', 0, 5).ok).toBe(false);
  });
  it('increase and decrease', () => {
    const inc = calculatePercent('increase', 10, 200);
    const dec = calculatePercent('decrease', 10, 200);
    expect(inc.ok && inc.value).toBe(220);
    expect(dec.ok && dec.value).toBe(180);
  });
  it('rounds to 6 decimals', () => {
    const r = calculatePercent('whatPercent', 1, 3);
    expect(r.ok && r.value).toBe(33.333333);
  });
});
