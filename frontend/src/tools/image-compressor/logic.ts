export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_IMAGES = 10;
export const INPUT_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type OutputFormat = 'image/jpeg' | 'image/webp' | 'image/png';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(value >= 100 ? 0 : 1)} ${units[i]}`;
}

export function validateImageFile(file: { size: number; type: string }): string | null {
  if (!(INPUT_TYPES as readonly string[]).includes(file.type)) return 'Only JPG, PNG and WebP images are supported.';
  if (file.size === 0) return 'This file is empty.';
  if (file.size > MAX_FILE_BYTES) return `This file is larger than ${MAX_FILE_BYTES / 1024 / 1024} MB.`;
  return null;
}

/** Scale down to maxWidth keeping the aspect ratio. Never scales up. maxWidth 0 means no limit. */
export function scaleDimensions(width: number, height: number, maxWidth: number): { width: number; height: number } {
  if (maxWidth <= 0 || width <= maxWidth) return { width, height };
  const ratio = maxWidth / width;
  return { width: maxWidth, height: Math.max(1, Math.round(height * ratio)) };
}

/** Positive = smaller than the original. Negative = larger. */
export function savingsPercent(original: number, compressed: number): number {
  if (original <= 0) return 0;
  return Math.round(((original - compressed) / original) * 100);
}

export function extensionFor(format: OutputFormat): string {
  return format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
}

export function outputName(originalName: string, format: OutputFormat): string {
  const base = originalName.replace(/\.[^.]+$/, '').replace(/[^\w\-. ]+/g, '_') || 'image';
  return `${base}-compressed.${extensionFor(format)}`;
}
