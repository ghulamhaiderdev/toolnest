import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { PDFPage } from 'pdf-lib';

type InfoRow = { section: string; label: string; value: string };

export function formatSystemInfoReport(rows: InfoRow[], publicIp = '', generatedAt = new Date()): string {
  const lines = [
    'ToolNest System Information Report',
    `Generated: ${generatedAt.toISOString()}`,
    '',
  ];
  let currentSection = '';
  for (const row of rows) {
    if (row.section !== currentSection) {
      currentSection = row.section;
      lines.push(currentSection);
    }
    lines.push(`  ${row.label}: ${row.value}`);
  }
  if (publicIp) {
    if (currentSection !== 'Network') lines.push('Network');
    lines.push(`  Public IP (looked up via ipify.org): ${publicIp}`);
  }
  return lines.join('\n');
}

function pdfSafeText(value: string): string {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').replaceAll('×', 'x').replace(/[^\x20-\x7e]/g, '?');
}

function wrapText(value: string, font: Awaited<ReturnType<PDFDocument['embedFont']>>, size: number, maxWidth: number): string[] {
  const words = pdfSafeText(value).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    if (font.widthOfTextAtSize(word, size) <= maxWidth) {
      line = word;
      continue;
    }
    let fragment = '';
    for (const character of word) {
      if (font.widthOfTextAtSize(`${fragment}${character}`, size) > maxWidth && fragment) {
        lines.push(fragment);
        fragment = character;
      } else {
        fragment += character;
      }
    }
    line = fragment;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

export async function createSystemInfoPdf(rows: InfoRow[], publicIp = '', generatedAt = new Date()): Promise<Uint8Array> {
  const document = await PDFDocument.create();
  document.setTitle('ToolNest System Information Report');
  document.setAuthor('ToolNest');
  const regular = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  const bottom = 52;
  let page: PDFPage = document.addPage([pageWidth, pageHeight]);
  let y = 0;
  let section = '';

  const drawPageHeader = () => {
    page.drawRectangle({ x: 0, y: pageHeight - 8, width: pageWidth, height: 8, color: rgb(0.89, 0.36, 0.24) });
    page.drawText('TOOLNEST  /  SYSTEM CHECKER', { x: margin, y: pageHeight - 31, size: 8, font: bold, color: rgb(0.42, 0.45, 0.4) });
    y = pageHeight - 55;
  };
  const addPage = () => {
    page = document.addPage([pageWidth, pageHeight]);
    section = '';
    drawPageHeader();
  };
  drawPageHeader();

  page.drawText('System information report', { x: margin, y, size: 22, font: bold, color: rgb(0.1, 0.13, 0.1) });
  y -= 20;
  page.drawText(`Generated ${generatedAt.toISOString()}`, { x: margin, y, size: 9, font: regular, color: rgb(0.42, 0.45, 0.4) });
  y -= 25;
  page.drawRectangle({ x: margin, y: y - 8, width: contentWidth, height: 30, color: rgb(0.96, 0.96, 0.92) });
  page.drawText('This report was created on your device. It is not uploaded by this download.', {
    x: margin + 12, y: y + 2, size: 8, font: regular, color: rgb(0.27, 0.31, 0.27),
  });
  y -= 39;

  const allRows = publicIp
    ? [...rows, { section: 'Network', label: 'Public IP (looked up via ipify.org)', value: publicIp }]
    : rows;
  for (const row of allRows) {
    const startsSection = row.section !== section;
    const valueLines = wrapText(row.value, regular, 9, contentWidth - 20);
    const rowHeight = 20 + valueLines.length * 12;
    if (y - rowHeight - (startsSection ? 22 : 0) < bottom) addPage();
    if (row.section !== section) {
      section = row.section;
      page.drawRectangle({ x: margin, y: y - 4, width: 4, height: 14, color: rgb(0.89, 0.36, 0.24) });
      page.drawText(pdfSafeText(section).toUpperCase(), { x: margin + 11, y, size: 9, font: bold, color: rgb(0.1, 0.13, 0.1) });
      y -= 22;
    }
    page.drawText(pdfSafeText(row.label), { x: margin + 10, y, size: 8, font: bold, color: rgb(0.42, 0.45, 0.4) });
    y -= 12;
    for (const line of valueLines) {
      page.drawText(line, { x: margin + 10, y, size: 9, font: regular, color: rgb(0.1, 0.13, 0.1) });
      y -= 12;
    }
    y -= 8;
  }

  const pages = document.getPages();
  pages.forEach((currentPage, index) => {
    currentPage.drawLine({
      start: { x: margin, y: 37 },
      end: { x: pageWidth - margin, y: 37 },
      thickness: 0.5,
      color: rgb(0.85, 0.86, 0.82),
    });
    currentPage.drawText(`ToolNest  -  ${index + 1} / ${pages.length}`, {
      x: margin, y: 23, size: 8, font: regular, color: rgb(0.5, 0.53, 0.48),
    });
  });

  return document.save();
}
