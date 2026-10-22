export interface BillEstimate {
  units: number;
  rate: number;
  fixed: number;
  adjustment: number;
  other: number;
  taxPercent: number;
  energy: number;
  taxable: number;
  tax: number;
  total: number;
}

export function estimateElectricityBill(input: Omit<BillEstimate, 'energy' | 'taxable' | 'tax' | 'total'>): BillEstimate {
  const energy = input.units * input.rate;
  const taxable = energy + input.fixed + input.adjustment * input.units + input.other;
  const tax = taxable * input.taxPercent / 100;
  return { ...input, energy, taxable, tax, total: taxable + tax };
}

export function formatPKR(amount: number): string {
  return new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(amount);
}
