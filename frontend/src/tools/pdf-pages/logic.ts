export function parsePageRanges(input: string, pageCount: number): number[][] {
  if (!Number.isInteger(pageCount) || pageCount < 1) throw new Error('The PDF has no pages.');
  const parts = input.split(',').map((part) => part.trim()).filter(Boolean);
  if (!parts.length) throw new Error('Enter one or more pages or ranges, such as 1-3, 5.');
  const groups = parts.map((part) => {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match) throw new Error(`“${part}” is not a valid page or range.`);
    const start = Number(match[1]); const end = Number(match[2] ?? match[1]);
    if (start < 1 || end < start || end > pageCount) throw new Error(`Page range “${part}” must be between 1 and ${pageCount}.`);
    return Array.from({ length: end - start + 1 }, (_, index) => start + index - 1);
  });
  const used = groups.flat();
  if (new Set(used).size !== used.length) throw new Error('A page appears more than once. Use separate non-overlapping ranges.');
  return groups;
}

export function moveFile<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length) return items;
  const next = [...items]; const [item] = next.splice(from, 1); next.splice(to, 0, item);
  return next;
}
