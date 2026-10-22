export type CsvOptions = { trimCells: boolean; removeBlankRows: boolean; removeDuplicateRows: boolean };

function delimiterFor(text: string): string {
  const sample = text.split(/\r?\n/, 5).filter(Boolean).slice(0, 4);
  const candidates = [',', '\t', ';'];
  const counts = candidates.map((delimiter) => sample.map((line) => {
    let quoted = false, count = 0;
    for (let i = 0; i < line.length; i++) { if (line[i] === '"' && line[i + 1] === '"' && quoted) i++; else if (line[i] === '"') quoted = !quoted; else if (line[i] === delimiter && !quoted) count++; }
    return count;
  }));
  let best = 0;
  for (let i = 1; i < candidates.length; i++) if (counts[i].reduce((a, b) => a + b, 0) > counts[best].reduce((a, b) => a + b, 0)) best = i;
  return candidates[best];
}

export function parseCsv(text: string, delimiter = delimiterFor(text)): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell.length === 0) quoted = true;
    else if (char === delimiter) { row.push(cell); cell = ''; }
    else if (char === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += char;
  }
  if (quoted) throw new Error('This CSV has an unmatched quotation mark.');
  if (cell.length || row.length || text.endsWith(delimiter)) { row.push(cell.replace(/\r$/, '')); rows.push(row); }
  return rows;
}

export function cleanCsv(text: string, options: CsvOptions): { csv: string; inputRows: number; outputRows: number } {
  const rows = parseCsv(text).map((row) => options.trimCells ? row.map((cell) => cell.trim()) : row);
  const filtered = rows.filter((row) => !options.removeBlankRows || row.some((cell) => cell.length > 0));
  const unique = options.removeDuplicateRows ? filtered.filter((row, index) => filtered.findIndex((candidate) => JSON.stringify(candidate) === JSON.stringify(row)) === index) : filtered;
  const csv = unique.map((row) => row.map((cell) => /[",\r\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell).join(',')).join('\r\n');
  return { csv, inputRows: rows.length, outputRows: unique.length };
}
