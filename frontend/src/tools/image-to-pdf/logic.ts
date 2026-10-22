export type PageSizeId = 'a4' | 'letter' | 'image';

/** Page sizes in PDF points (1 pt = 1/72 inch). */
export const PAGE_SIZES: Record<Exclude<PageSizeId, 'image'>, { width: number; height: number }> = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 },
};

export const MAX_PDF_IMAGES = 30;

export interface Placement {
  pageWidth: number;
  pageHeight: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Work out the page and where to draw the image. y is measured from the bottom
 * (PDF coordinates). "image" makes the page match the image (1 px = 0.75 pt).
 */
export function placeImage(imgW: number, imgH: number, size: PageSizeId, margin: number): Placement {
  if (size === 'image') {
    const w = Math.max(1, imgW * 0.75);
    const h = Math.max(1, imgH * 0.75);
    return { pageWidth: w, pageHeight: h, x: 0, y: 0, width: w, height: h };
  }
  const page = PAGE_SIZES[size];
  const availW = Math.max(1, page.width - margin * 2);
  const availH = Math.max(1, page.height - margin * 2);
  const scale = Math.min(availW / imgW, availH / imgH);
  const width = imgW * scale;
  const height = imgH * scale;
  return {
    pageWidth: page.width,
    pageHeight: page.height,
    x: (page.width - width) / 2,
    y: (page.height - height) / 2,
    width,
    height,
  };
}

export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  if (from < 0 || from >= items.length || to < 0 || to >= items.length || from === to) return [...items];
  const copy = [...items];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export function pdfFileName(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `toolnest-images-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}.pdf`;
}

/**
 * Reads the EXIF orientation (1-8) of a JPEG. Returns 1 when there is none.
 * Phone photos are often stored sideways with an orientation flag; PDF embedding ignores that flag,
 * so the tool redraws those images upright before adding them.
 */
export function readJpegOrientation(bytes: Uint8Array): number {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return 1;
  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) return 1;
    const marker = bytes[offset + 1];
    const size = (bytes[offset + 2] << 8) | bytes[offset + 3];
    const isExif =
      marker === 0xe1 && size >= 8 &&
      bytes[offset + 4] === 0x45 && bytes[offset + 5] === 0x78 && bytes[offset + 6] === 0x69 && bytes[offset + 7] === 0x66 &&
      bytes[offset + 8] === 0 && bytes[offset + 9] === 0;
    if (isExif) {
      const tiff = offset + 10;
      const little = bytes[tiff] === 0x49 && bytes[tiff + 1] === 0x49;
      const big = bytes[tiff] === 0x4d && bytes[tiff + 1] === 0x4d;
      if (!little && !big) return 1;
      const u16 = (o: number) => (little ? bytes[o] | (bytes[o + 1] << 8) : (bytes[o] << 8) | bytes[o + 1]);
      const u32 = (o: number) =>
        little
          ? (bytes[o] | (bytes[o + 1] << 8) | (bytes[o + 2] << 16) | (bytes[o + 3] << 24)) >>> 0
          : ((bytes[o] << 24) | (bytes[o + 1] << 16) | (bytes[o + 2] << 8) | bytes[o + 3]) >>> 0;
      const ifd = tiff + u32(tiff + 4);
      if (ifd + 2 > bytes.length) return 1;
      const count = u16(ifd);
      for (let i = 0; i < count; i += 1) {
        const entry = ifd + 2 + i * 12;
        if (entry + 12 > bytes.length) return 1;
        if (u16(entry) === 0x0112) {
          const v = u16(entry + 8);
          return v >= 1 && v <= 8 ? v : 1;
        }
      }
      return 1;
    }
    if (marker === 0xda) return 1;
    offset += 2 + size;
  }
  return 1;
}
