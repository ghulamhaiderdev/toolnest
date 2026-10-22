export type IndentOption = 2 | 4 | 'tab';

export interface JsonStats {
  type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
  size?: number;
}

export type JsonResult =
  | { ok: true; output: string; stats: JsonStats }
  | { ok: false; message: string; line?: number; column?: number };

function locate(text: string, position: number): { line: number; column: number } {
  let line = 1;
  let column = 1;
  const end = Math.min(position, text.length);
  for (let i = 0; i < end; i += 1) {
    if (text[i] === '\n') {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }
  return { line, column };
}

interface Found {
  pos: number;
  message: string;
}

/**
 * Browsers word JSON.parse errors differently (and some give no position), so when
 * parsing fails we walk the text ourselves to find the first real error.
 */
function findJsonError(s: string): Found | null {
  let i = 0;
  const fail = (message: string, pos = i): never => {
    throw { pos, message } as Found;
  };
  const ws = () => {
    while (i < s.length && ' \t\n\r'.includes(s[i])) i += 1;
  };
  const str = () => {
    i += 1;
    for (;;) {
      const c = s[i];
      if (c === undefined) fail('Unterminated string');
      if (c === '"') {
        i += 1;
        return;
      }
      if (c === '\\') {
        const n = s[i + 1];
        if (n !== undefined && '"\\/bfnrt'.includes(n)) i += 2;
        else if (n === 'u' && /^[0-9a-fA-F]{4}$/.test(s.slice(i + 2, i + 6))) i += 6;
        else fail('Invalid escape sequence');
      } else if (c < ' ') {
        fail('Control character inside a string (use \\n instead of a real line break)');
      } else {
        i += 1;
      }
    }
  };
  const num = () => {
    const re = /-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/y;
    re.lastIndex = i;
    const m = re.exec(s);
    if (!m) fail('Invalid number');
    else i += m[0].length;
  };
  const value = (): void => {
    ws();
    const c = s[i];
    if (c === undefined) fail('Unexpected end of input');
    if (c === '{') {
      i += 1;
      ws();
      if (s[i] === '}') {
        i += 1;
        return;
      }
      for (;;) {
        ws();
        if (s[i] !== '"') fail('Expected a property name in double quotes');
        str();
        ws();
        if (s[i] !== ':') fail("Expected ':' after the property name");
        i += 1;
        value();
        ws();
        if (s[i] === ',') {
          i += 1;
          continue;
        }
        if (s[i] === '}') {
          i += 1;
          return;
        }
        fail("Expected ',' or '}'");
      }
    } else if (c === '[') {
      i += 1;
      ws();
      if (s[i] === ']') {
        i += 1;
        return;
      }
      for (;;) {
        value();
        ws();
        if (s[i] === ',') {
          i += 1;
          continue;
        }
        if (s[i] === ']') {
          i += 1;
          return;
        }
        fail("Expected ',' or ']'");
      }
    } else if (c === '"') {
      str();
    } else if (c === '-' || (c >= '0' && c <= '9')) {
      num();
    } else if (s.startsWith('true', i)) {
      i += 4;
    } else if (s.startsWith('false', i)) {
      i += 5;
    } else if (s.startsWith('null', i)) {
      i += 4;
    } else {
      fail(`Unexpected character '${c}'`);
    }
  };
  try {
    value();
    ws();
    if (i < s.length) fail(`Unexpected character '${s[i]}' after the JSON value`);
    return null;
  } catch (e) {
    return e as Found;
  }
}

function explainError(text: string, error: unknown): JsonResult {
  const found = findJsonError(text);
  const raw = error instanceof Error ? error.message : String(error);
  const reason = found ? found.message : raw;
  const { line, column } = found ? locate(text, found.pos) : { line: undefined, column: undefined };

  let hint = '';
  if (/'[^']*'\s*:/.test(text) || /:\s*'[^']*'/.test(text)) {
    hint = ' JSON uses double quotes for keys and strings.';
  } else if (/,\s*[}\]]/.test(text)) {
    hint = ' Check for a trailing comma before a closing bracket.';
  }

  const where = line !== undefined ? ` (line ${line}, column ${column})` : '';
  return { ok: false, message: `Invalid JSON${where}: ${reason}.${hint}`, line, column };
}

function sortDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value !== null && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(obj).sort()) sorted[key] = sortDeep(obj[key]);
    return sorted;
  }
  return value;
}

function statsOf(value: unknown): JsonStats {
  if (value === null) return { type: 'null' };
  if (Array.isArray(value)) return { type: 'array', size: value.length };
  if (typeof value === 'object') return { type: 'object', size: Object.keys(value as object).length };
  return { type: typeof value as 'string' | 'number' | 'boolean' };
}

export function formatJson(input: string, indent: IndentOption = 2, sortKeys = false): JsonResult {
  if (input.trim() === '') return { ok: false, message: 'Enter some JSON first.' };
  try {
    const parsed: unknown = JSON.parse(input);
    const value = sortKeys ? sortDeep(parsed) : parsed;
    const space = indent === 'tab' ? '\t' : indent;
    return { ok: true, output: JSON.stringify(value, null, space), stats: statsOf(parsed) };
  } catch (error) {
    return explainError(input, error);
  }
}

export function minifyJson(input: string, sortKeys = false): JsonResult {
  if (input.trim() === '') return { ok: false, message: 'Enter some JSON first.' };
  try {
    const parsed: unknown = JSON.parse(input);
    const value = sortKeys ? sortDeep(parsed) : parsed;
    return { ok: true, output: JSON.stringify(value), stats: statsOf(parsed) };
  } catch (error) {
    return explainError(input, error);
  }
}
