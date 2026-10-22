import { describe, expect, it } from 'vitest';
import { PK_SALARY_SLABS, calculateSalaryTax } from '@toolnest/shared';

function tax(income: number): number {
  const r = calculateSalaryTax(income);
  if (!r.ok) throw new Error(r.error);
  return r.result.annualTax;
}

describe('calculateSalaryTax (FBR card, Tax Year 2027)', () => {
  it('is 0 up to Rs 600,000', () => {
    expect(tax(0)).toBe(0);
    expect(tax(600_000)).toBe(0);
  });
  it('matches the printed fixed amounts at every slab boundary', () => {
    expect(tax(1_200_000)).toBe(6_000);
    expect(tax(2_200_000)).toBe(116_000);
    expect(tax(3_200_000)).toBe(316_000);
    expect(tax(4_100_000)).toBe(541_000);
    expect(tax(5_600_000)).toBe(976_000);
    expect(tax(7_000_000)).toBe(1_424_000);
  });
  it('applies the marginal rate inside a slab', () => {
    expect(tax(1_000_000)).toBe(4_000); // 1% of 400,000
    expect(tax(2_000_000)).toBe(6_000 + 0.11 * 800_000);
    expect(tax(8_000_000)).toBe(1_424_000 + 0.35 * 1_000_000);
  });
  it('slab fixed amounts are consistent with the previous slab', () => {
    for (let i = 1; i < PK_SALARY_SLABS.length; i += 1) {
      const prev = PK_SALARY_SLABS[i - 1];
      const width = (prev.to as number) - prev.from;
      expect(prev.fixedTax + width * prev.rate).toBe(PK_SALARY_SLABS[i].fixedTax);
    }
  });
  it('breakdown rows add up to the total tax', () => {
    const r = calculateSalaryTax(4_500_000);
    if (!r.ok) throw new Error('expected ok');
    const sum = r.result.breakdown.reduce((s, row) => s + row.taxInSlab, 0);
    expect(Math.round(sum * 100) / 100).toBe(r.result.annualTax);
    const incomeSum = r.result.breakdown.reduce((s, row) => s + row.incomeInSlab, 0);
    expect(incomeSum).toBe(4_500_000);
  });
  it('reports monthly figures and rates', () => {
    const r = calculateSalaryTax(1_200_000);
    if (!r.ok) throw new Error('expected ok');
    expect(r.result.monthlyTax).toBe(500);
    expect(r.result.annualTakeHome).toBe(1_194_000);
    expect(r.result.marginalRate).toBe(0.01);
    expect(r.result.effectiveRate).toBeCloseTo(0.005, 6);
  });
  it('rejects negative, NaN and absurd values', () => {
    expect(calculateSalaryTax(-1).ok).toBe(false);
    expect(calculateSalaryTax(Number.NaN).ok).toBe(false);
    expect(calculateSalaryTax(1e15).ok).toBe(false);
  });
});
