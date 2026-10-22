import { describe, expect, it } from 'vitest';
import { moveItem, pdfFileName, placeImage, readJpegOrientation } from './logic';

describe('placeImage', () => {
  it('fits a wide image inside A4 with margins and centres it', () => {
    const p = placeImage(2000, 1000, 'a4', 36);
    expect(p.pageWidth).toBeCloseTo(595.28, 2);
    expect(p.width).toBeCloseTo(595.28 - 72, 2);
    expect(p.height).toBeCloseTo(p.width / 2, 5);
    expect(p.x).toBeCloseTo(36, 2);
    expect(p.y).toBeCloseTo((841.89 - p.height) / 2, 2);
  });
  it('fits a tall image by height', () => {
    const p = placeImage(1000, 3000, 'letter', 0);
    expect(p.height).toBeCloseTo(792, 2);
    expect(p.width).toBeCloseTo(264, 2);
  });
  it('image mode matches the image size at 0.75 pt per pixel', () => {
    const p = placeImage(800, 400, 'image', 20);
    expect(p).toEqual({ pageWidth: 600, pageHeight: 300, x: 0, y: 0, width: 600, height: 300 });
  });
});

describe('moveItem', () => {
  it('moves an item', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveItem(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'c', 'b']);
  });
  it('ignores invalid moves and does not mutate', () => {
    const src = ['a', 'b'];
    expect(moveItem(src, 0, 5)).toEqual(['a', 'b']);
    expect(moveItem(src, 1, 0)).toEqual(['b', 'a']);
    expect(src).toEqual(['a', 'b']);
  });
});

describe('pdfFileName', () => {
  it('uses the date', () => {
    expect(pdfFileName(new Date(2026, 9, 12))).toBe('toolnest-images-20261012.pdf');
  });
});

function jpegWithOrientation(value: number, little: boolean): Uint8Array {
  const u16 = (n: number) => (little ? [n & 255, n >> 8] : [n >> 8, n & 255]);
  const u32 = (n: number) => (little ? [n & 255, (n >> 8) & 255, 0, 0] : [0, 0, (n >> 8) & 255, n & 255]);
  const tiff = [...(little ? [0x49, 0x49] : [0x4d, 0x4d]), ...u16(42), ...u32(8), ...u16(1), ...u16(0x0112), ...u16(3), ...u32(1), ...u16(value), 0, 0, ...u32(0)];
  const exif = [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff];
  const size = exif.length + 2;
  return Uint8Array.from([0xff, 0xd8, 0xff, 0xe1, size >> 8, size & 255, ...exif, 0xff, 0xd9]);
}

describe('readJpegOrientation', () => {
  it('reads little-endian and big-endian EXIF orientation', () => {
    expect(readJpegOrientation(jpegWithOrientation(6, true))).toBe(6);
    expect(readJpegOrientation(jpegWithOrientation(3, false))).toBe(3);
  });
  it('returns 1 when there is no EXIF or the data is not a JPEG', () => {
    expect(readJpegOrientation(Uint8Array.from([0xff, 0xd8, 0xff, 0xd9]))).toBe(1);
    expect(readJpegOrientation(Uint8Array.from([1, 2, 3, 4, 5]))).toBe(1);
    expect(readJpegOrientation(new Uint8Array(0))).toBe(1);
  });
  it('ignores out-of-range values', () => {
    expect(readJpegOrientation(jpegWithOrientation(9, true))).toBe(1);
  });
});
