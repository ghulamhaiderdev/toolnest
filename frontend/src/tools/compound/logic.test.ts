import { describe, expect, it } from 'vitest';
import { calculateCompound, validateCompound } from './logic';

const base = { principal: 100000, annualRatePercent: 10, years: 5, compoundsPerYear: 1 as const, monthlyDeposit: 0 };

describe('calculateCompound', () => {
  it('matches P(1+r)^t for yearly compounding', () => {
    const r = calculateCompound(base);
    expect(r.ok && r.result.finalBalance).toBeCloseTo(161051, 0);
    expect(r.ok && r.result.interestEarned).toBeCloseTo(61051, 0);
  });
  it('matches P(1+r/12)^(12t) for monthly compounding', () => {
    const r = calculateCompound({ ...base, compoundsPerYear: 12 });
    expect(r.ok && r.result.finalBalance).toBeCloseTo(100000 * Math.pow(1 + 0.1 / 12, 60), 0);
  });
  it('with 0% interest the balance is just the deposits', () => {
    const r = calculateCompound({ ...base, annualRatePercent: 0, years: 2, monthlyDeposit: 1000 });
    expect(r.ok && r.result.finalBalance).toBe(124000);
    expect(r.ok && r.result.interestEarned).toBe(0);
  });
  it('matches the annuity formula with monthly deposits', () => {
    const r = calculateCompound({ principal: 0, annualRatePercent: 12, years: 10, compoundsPerYear: 12, monthlyDeposit: 5000 });
    const i = 0.01;
    const m = 120;
    const expected = 5000 * ((Math.pow(1 + i, m) - 1) / i);
    expect(r.ok && r.result.finalBalance).toBeCloseTo(expected, 0);
  });
  it('returns one row per year and the last row equals the final balance', () => {
    const r = calculateCompound(base);
    if (!r.ok) throw new Error('expected ok');
    expect(r.result.rows.length).toBe(5);
    expect(r.result.rows[4].balance).toBe(r.result.finalBalance);
  });
});

describe('validateCompound', () => {
  it('rejects negative amounts', () => {
    expect(validateCompound({ ...base, principal: -1 })).not.toBeNull();
  });
  it('rejects a rate over 100%', () => {
    expect(validateCompound({ ...base, annualRatePercent: 101 })).not.toBeNull();
  });
  it('rejects fractional years', () => {
    expect(validateCompound({ ...base, years: 2.5 })).not.toBeNull();
  });
  it('requires some money', () => {
    expect(validateCompound({ ...base, principal: 0 })).not.toBeNull();
  });
  it('accepts valid input', () => {
    expect(validateCompound(base)).toBeNull();
  });
});
