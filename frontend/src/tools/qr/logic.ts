export const QR_MAX_CHARS = 1000;
export const QR_MIN_SIZE = 128;
export const QR_MAX_SIZE = 1024;

export type ErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export function validateQrText(text: string): string | null {
  if (text.trim() === '') return 'Enter some text or a link first.';
  if (text.length > QR_MAX_CHARS) return `Text is too long. The limit is ${QR_MAX_CHARS} characters.`;
  return null;
}

export function clampSize(size: number): number {
  if (!Number.isFinite(size)) return 256;
  return Math.min(QR_MAX_SIZE, Math.max(QR_MIN_SIZE, Math.round(size)));
}

export function normalizeHex(input: string): string | null {
  const v = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(v)) {
    return `#${v.split('').map((c) => c + c).join('').toLowerCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(v)) return `#${v.toLowerCase()}`;
  return null;
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function luminance(hex: string): number {
  const h = normalizeHex(hex);
  if (!h) return 0;
  const r = parseInt(h.slice(1, 3), 16);
  const g = parseInt(h.slice(3, 5), 16);
  const b = parseInt(h.slice(5, 7), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio between two colours (1 to 21). */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export function hasGoodContrast(foreground: string, background: string): boolean {
  return contrastRatio(foreground, background) >= 4;
}

export function darkOnLight(foreground: string, background: string): boolean {
  return luminance(foreground) < luminance(background);
}
