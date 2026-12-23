import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { createSystemInfoPdf, formatSystemInfoReport } from './report';

describe('formatSystemInfoReport', () => {
  it('formats grouped system details and includes an optional public IP only when requested', () => {
    const generatedAt = new Date('2026-12-23T10:00:00.000Z');
    const rows = [
      { section: 'Device', label: 'Browser', value: 'Firefox' },
      { section: 'Display', label: 'Resolution', value: '1440 × 900 px' },
    ];
    const report = formatSystemInfoReport(rows, '', generatedAt);
    expect(report).toContain('Device\n  Browser: Firefox');
    expect(report).toContain('Display\n  Resolution: 1440 × 900 px');
    expect(report).toContain('Generated: 2026-12-23T10:00:00.000Z');
    expect(report).not.toContain('Public IP');
    expect(formatSystemInfoReport(rows, '203.0.113.4', generatedAt)).toContain('Public IP (looked up via ipify.org): 203.0.113.4');
  });

  it('creates a readable PDF and adds pages instead of clipping long reports', async () => {
    const generatedAt = new Date('2026-12-23T10:00:00.000Z');
    const rows = Array.from({ length: 80 }, (_, index) => ({
      section: `Section ${Math.floor(index / 10) + 1}`,
      label: `System detail ${index + 1}`,
      value: 'A long browser-provided value that should wrap cleanly in the exported system report.',
    }));
    const bytes = await createSystemInfoPdf(rows, '', generatedAt);
    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getTitle()).toBe('ToolNest System Information Report');
    expect(pdf.getPageCount()).toBeGreaterThan(1);
  });
});
