export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

const SETS = {
  uppercase: { normal: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', clear: 'ABCDEFGHJKLMNPQRSTUVWXYZ' },
  lowercase: { normal: 'abcdefghijklmnopqrstuvwxyz', clear: 'abcdefghjkmnpqrstuvwxyz' },
  numbers: { normal: '0123456789', clear: '23456789' },
  symbols: '!@#$%^&*()-_=+[]{};:,.?',
} as const;

function secureIndex(max: number): number {
  const source = globalThis.crypto;
  if (!source?.getRandomValues) throw new Error('Secure random generation is not available in this browser.');
  const range = 0x1_0000_0000;
  const ceiling = Math.floor(range / max) * max;
  let value: number;
  do {
    const numbers = new Uint32Array(1);
    source.getRandomValues(numbers);
    value = numbers[0];
  } while (value >= ceiling);
  return value % max;
}

export function generatePassword(options: PasswordOptions): string {
  if (!Number.isInteger(options.length) || options.length < 8 || options.length > 128) {
    throw new Error('Choose a password length from 8 to 128 characters.');
  }

  const alphabet = options.excludeAmbiguous;
  const groups = [
    options.uppercase ? (alphabet ? SETS.uppercase.clear : SETS.uppercase.normal) : '',
    options.lowercase ? (alphabet ? SETS.lowercase.clear : SETS.lowercase.normal) : '',
    options.numbers ? (alphabet ? SETS.numbers.clear : SETS.numbers.normal) : '',
    options.symbols ? SETS.symbols : '',
  ].filter(Boolean);

  if (groups.length === 0) throw new Error('Select at least one character type.');
  if (options.length < groups.length) throw new Error('Choose a longer password or fewer character types.');

  const pool = groups.join('');
  const characters = groups.map((group) => group[secureIndex(group.length)]);
  while (characters.length < options.length) characters.push(pool[secureIndex(pool.length)]);

  // Secure Fisher-Yates shuffle so required character types do not stay in fixed positions.
  for (let i = characters.length - 1; i > 0; i -= 1) {
    const j = secureIndex(i + 1);
    [characters[i], characters[j]] = [characters[j], characters[i]];
  }
  return characters.join('');
}
