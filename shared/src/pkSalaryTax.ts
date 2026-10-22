/**
 * Pakistan salaried-individual income tax slabs.
 *
 * SOURCE (official): FBR "Withholding Income Tax Rate Card", section 149 (Salary),
 * "UPDATED UP TO JUNE 30, 2026 AS PER FINANCE ACT, 2026", Tax Year 2027
 * (1 July 2026 - 30 June 2027).
 * https://download1.fbr.gov.pk/Docs/202681113864992WithholdingTaxRatesCard2027.pdf
 * Checked against that document on 2026-10-12.
 *
 * The card says it is a facilitation tool and that the Income Tax Ordinance, 2001
 * (as amended) prevails. Re-verify these numbers every time a new Finance Act is passed.
 */
export interface SalarySlab {
  /** Taxable income above this amount (PKR per year) falls in this slab. */
  from: number;
  /** Upper limit of the slab; null for the top slab. */
  to: number | null;
  /** Fixed tax payable on income up to `from`, as printed on the FBR card. */
  fixedTax: number;
  /** Rate applied to the amount above `from`. 0.11 = 11%. */
  rate: number;
}

export const PK_SALARY_TAX_SOURCE = {
  taxYear: 2027,
  periodLabel: '1 July 2026 to 30 June 2027',
  documentName: 'FBR Withholding Income Tax Rate Card (updated up to 30 June 2026 as per Finance Act, 2026), section 149 Salary',
  url: 'https://download1.fbr.gov.pk/Docs/202681113864992WithholdingTaxRatesCard2027.pdf',
  verifiedOn: '2026-10-12',
} as const;

export const PK_SALARY_SLABS: readonly SalarySlab[] = [
  { from: 0, to: 600_000, fixedTax: 0, rate: 0 },
  { from: 600_000, to: 1_200_000, fixedTax: 0, rate: 0.01 },
  { from: 1_200_000, to: 2_200_000, fixedTax: 6_000, rate: 0.11 },
  { from: 2_200_000, to: 3_200_000, fixedTax: 116_000, rate: 0.2 },
  { from: 3_200_000, to: 4_100_000, fixedTax: 316_000, rate: 0.25 },
  { from: 4_100_000, to: 5_600_000, fixedTax: 541_000, rate: 0.29 },
  { from: 5_600_000, to: 7_000_000, fixedTax: 976_000, rate: 0.32 },
  { from: 7_000_000, to: null, fixedTax: 1_424_000, rate: 0.35 },
];

export interface SlabBreakdownRow {
  slab: SalarySlab;
  /** Part of the income that falls inside this slab. */
  incomeInSlab: number;
  /** Tax attributable to this slab (so that rows add up to the total). */
  taxInSlab: number;
}

export interface SalaryTaxResult {
  annualIncome: number;
  annualTax: number;
  monthlyTax: number;
  annualTakeHome: number;
  monthlyTakeHome: number;
  /** annualTax / annualIncome, 0 when income is 0. */
  effectiveRate: number;
  /** Rate of the slab the last rupee falls in. */
  marginalRate: number;
  breakdown: SlabBreakdownRow[];
}

export type SalaryTaxError = { ok: false; error: string };
export type SalaryTaxOk = { ok: true; result: SalaryTaxResult };

export function calculateSalaryTax(annualIncome: number): SalaryTaxOk | SalaryTaxError {
  if (!Number.isFinite(annualIncome)) return { ok: false, error: 'Enter a valid number.' };
  if (annualIncome < 0) return { ok: false, error: 'Income cannot be negative.' };
  if (annualIncome > 1_000_000_000_000) return { ok: false, error: 'That number is too large.' };

  const income = Math.round(annualIncome * 100) / 100;
  let slabIndex = 0;
  for (let i = 0; i < PK_SALARY_SLABS.length; i += 1) {
    const s = PK_SALARY_SLABS[i];
    if (income > s.from) slabIndex = i;
  }
  const top = PK_SALARY_SLABS[slabIndex];
  const annualTax = Math.round((top.fixedTax + (income - top.from) * top.rate) * 100) / 100;

  // Per-slab breakdown: each slab's marginal share. Rows sum to the total tax.
  const breakdown: SlabBreakdownRow[] = [];
  let previousTax = 0;
  for (const slab of PK_SALARY_SLABS) {
    const upper = slab.to ?? Infinity;
    const incomeInSlab = Math.max(0, Math.min(income, upper) - slab.from);
    const taxAtEnd = income > slab.from ? slab.fixedTax + incomeInSlab * slab.rate : 0;
    const taxInSlab = income > slab.from ? Math.round((taxAtEnd - previousTax) * 100) / 100 : 0;
    if (income > slab.from) previousTax = taxAtEnd;
    breakdown.push({ slab, incomeInSlab, taxInSlab });
  }

  const round2 = (n: number) => Math.round(n * 100) / 100;
  return {
    ok: true,
    result: {
      annualIncome: income,
      annualTax,
      monthlyTax: round2(annualTax / 12),
      annualTakeHome: round2(income - annualTax),
      monthlyTakeHome: round2((income - annualTax) / 12),
      effectiveRate: income > 0 ? annualTax / income : 0,
      marginalRate: top.rate,
      breakdown,
    },
  };
}
