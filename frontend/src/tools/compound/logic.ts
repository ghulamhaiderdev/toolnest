export type Compounding = 1 | 2 | 4 | 12 | 365;

export interface CompoundInput {
  principal: number;
  annualRatePercent: number;
  years: number;
  compoundsPerYear: Compounding;
  monthlyDeposit: number;
}

export interface YearRow {
  year: number;
  deposits: number;
  interest: number;
  balance: number;
}

export interface CompoundResult {
  finalBalance: number;
  totalDeposits: number;
  interestEarned: number;
  rows: YearRow[];
}

export type CompoundOutcome = { ok: true; result: CompoundResult } | { ok: false; message: string };

export function validateCompound(i: CompoundInput): string | null {
  const nums = [i.principal, i.annualRatePercent, i.years, i.monthlyDeposit];
  if (nums.some((n) => !Number.isFinite(n))) return 'Enter valid numbers in every field.';
  if (i.principal < 0 || i.monthlyDeposit < 0) return 'Amounts cannot be negative.';
  if (i.principal === 0 && i.monthlyDeposit === 0) return 'Enter a starting amount or a monthly deposit.';
  if (i.annualRatePercent < 0 || i.annualRatePercent > 100) return 'The interest rate must be between 0% and 100%.';
  if (!Number.isInteger(i.years) || i.years < 1 || i.years > 100) return 'Years must be a whole number from 1 to 100.';
  if (i.principal > 1e12 || i.monthlyDeposit > 1e12) return 'That amount is too large.';
  return null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * The balance is stepped month by month. The yearly rate is converted to the
 * equivalent monthly rate for the chosen compounding frequency, then each month:
 * balance = balance x (1 + monthlyRate) + deposit (deposit added at month end).
 */
export function calculateCompound(input: CompoundInput): CompoundOutcome {
  const error = validateCompound(input);
  if (error) return { ok: false, message: error };

  const r = input.annualRatePercent / 100;
  const n = input.compoundsPerYear;
  const monthlyRate = Math.pow(1 + r / n, n / 12) - 1;

  let balance = input.principal;
  let deposits = input.principal;
  const rows: YearRow[] = [];

  for (let month = 1; month <= input.years * 12; month += 1) {
    balance = balance * (1 + monthlyRate) + input.monthlyDeposit;
    deposits += input.monthlyDeposit;
    if (month % 12 === 0) {
      rows.push({
        year: month / 12,
        deposits: round2(deposits),
        interest: round2(balance - deposits),
        balance: round2(balance),
      });
    }
  }

  return {
    ok: true,
    result: {
      finalBalance: round2(balance),
      totalDeposits: round2(deposits),
      interestEarned: round2(balance - deposits),
      rows,
    },
  };
}
