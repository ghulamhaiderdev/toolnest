import { describe, expect, it } from 'vitest';
import { MAX_FILE_BYTES, formatBytes, outputName, savingsPercent, scaleDimensions, validateImageFile } from './logic';

describe('formatBytes', () => {
  it('formats common sizes', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(3.2 * 1024 * 1024)).toBe('3.2 MB');
  });
  it('handles bad input', () => {
    expect(formatBytes(-5)).toBe('0 B');
    expect(formatBytes(Number.NaN)).toBe('0 B');
  });
});

describe('validateImageFile', () => {
  it('accepts jpg/png/webp', () => {
    expect(validateImageFile({ size: 1000, type: 'image/jpeg' })).toBeNull();
    expect(validateImageFile({ size: 1000, type: 'image/png' })).toBeNull();
    expect(validateImageFile({ size: 1000, type: 'image/webp' })).toBeNull();
  });
  it('rejects other types, empty and oversized files', () => {
    expect(validateImageFile({ size: 1000, type: 'image/gif' })).not.toBeNull();
    expect(validateImageFile({ size: 1000, type: 'application/pdf' })).not.toBeNull();
    expect(validateImageFile({ size: 0, type: 'image/png' })).not.toBeNull();
    expect(validateImageFile({ size: MAX_FILE_BYTES + 1, type: 'image/png' })).not.toBeNull();
  });
});

describe('scaleDimensions', () => {
  it('scales down keeping the ratio', () => {
    expect(scaleDimensions(4000, 3000, 1000)).toEqual({ width: 1000, height: 750 });
  });
  it('never scales up', () => {
    expect(scaleDimensions(800, 600, 1000)).toEqual({ width: 800, height: 600 });
  });
  it('0 means no limit', () => {
    expect(scaleDimensions(4000, 3000, 0)).toEqual({ width: 4000, height: 3000 });
  });
});

describe('savingsPercent', () => {
  it('computes savings', () => {
    expect(savingsPercent(1000, 250)).toBe(75);
    expect(savingsPercent(1000, 1200)).toBe(-20);
    expect(savingsPercent(0, 10)).toBe(0);
  });
});

describe('outputName', () => {
  it('replaces the extension and cleans the name', () => {
    expect(outputName('my photo.PNG', 'image/jpeg')).toBe('my photo-compressed.jpg');
    expect(outputName('a/b?.jpeg', 'image/webp')).toBe('a_b_-compressed.webp');
  });
});
