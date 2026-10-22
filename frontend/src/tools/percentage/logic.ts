export type PercentMode = 'percentOf' | 'whatPercent' | 'change' | 'increase' | 'decrease';

export type PercentResult =
  | { ok: true; value: number; display: string; formula: string }
  | { ok: false; message: string };

export function parseNumber(input: string): number | null {
  const cleaned = input.replace(/[,\s_]/g, '');
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

const round6 = (n: number) => Math.round(n * 1e6) / 1e6;

export function formatNumber(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 6 });
}

/**
 * percentOf:   a% of b
 * whatPercent: a is what % of b
 * change:      % change going from a to b
 * increase:    b increased by a%
 * decrease:    b decreased by a%
 */
export function calculatePercent(mode: PercentMode, a: number, b: number): PercentResult {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return { ok: false, message: 'Enter valid numbers.' };

  switch (mode) {
    case 'percentOf': {
      const value = round6((a / 100) * b);
      return { ok: true, value, display: formatNumber(value), formula: `${formatNumber(a)} ÷ 100 × ${formatNumber(b)}` };
    }
    case 'whatPercent': {
      if (b === 0) return { ok: false, message: 'The second number cannot be 0.' };
      const value = round6((a / b) * 100);
      return { ok: true, value, display: `${formatNumber(value)}%`, formula: `${formatNumber(a)} ÷ ${formatNumber(b)} × 100` };
    }
    case 'change': {
      if (a === 0) return { ok: false, message: 'Percentage change from 0 is undefined.' };
      const value = round6(((b - a) / Math.abs(a)) * 100);
      const sign = value > 0 ? '+' : '';
      return {
        ok: true,
        value,
        display: `${sign}${formatNumber(value)}%`,
        formula: `(${formatNumber(b)} − ${formatNumber(a)}) ÷ |${formatNumber(a)}| × 100`,
      };
    }
    case 'increase': {
      const value = round6(b * (1 + a / 100));
      return { ok: true, value, display: formatNumber(value), formula: `${formatNumber(b)} × (1 + ${formatNumber(a)} ÷ 100)` };
    }
    case 'decrease': {
      const value = round6(b * (1 - a / 100));
      return { ok: true, value, display: formatNumber(value), formula: `${formatNumber(b)} × (1 − ${formatNumber(a)} ÷ 100)` };
    }
    default:
      return { ok: false, message: 'Unknown mode.' };
  }
}
