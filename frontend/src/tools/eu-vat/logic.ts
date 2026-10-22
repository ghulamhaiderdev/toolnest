export type VatMode = 'add' | 'remove';

export interface VatResult {
  net: number;
  vat: number;
  gross: number;
}

/** Parse European decimal commas and common dot/comma thousands formats. */
export function parseVatNumber(input: string): number | null {
  let value = input.trim().replace(/[\s\u00a0\u202f]/g, '');
  if (!value || !/^[+\-\d.,]+$/.test(value)) return null;

  const comma = value.lastIndexOf(',');
  const dot = value.lastIndexOf('.');
  if (comma >= 0 && dot >= 0) {
    const decimal = comma > dot ? ',' : '.';
    const thousands = decimal === ',' ? /\./g : /,/g;
    value = value.replace(thousands, '').replace(decimal, '.');
  } else if (comma >= 0) {
    if ((value.match(/,/g) ?? []).length > 1) value = value.replace(/,/g, '');
    else value = value.replace(',', '.');
  } else if ((value.match(/\./g) ?? []).length > 1) {
    value = value.replace(/\./g, '');
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function calculateVat(amount: number, ratePercent: number, mode: VatMode): VatResult | null {
  if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(ratePercent) || ratePercent < 0 || ratePercent > 100) return null;
  const rawNet = mode === 'add' ? amount : amount / (1 + ratePercent / 100);
  const net = Math.round((rawNet + Number.EPSILON) * 100) / 100;
  const gross = mode === 'add' ? Math.round((amount * (1 + ratePercent / 100) + Number.EPSILON) * 100) / 100 : amount;
  const vat = Math.round(((gross - net) + Number.EPSILON) * 100) / 100;
  return { net, vat, gross };
}
