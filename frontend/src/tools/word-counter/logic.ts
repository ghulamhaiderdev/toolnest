export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingMinutes: number;
  speakingMinutes: number;
}

export const READING_WPM = 200;
export const SPEAKING_WPM = 130;

function segmenter(granularity: 'word' | 'grapheme'): Intl.Segmenter | null {
  return typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity }) : null;
}

export function countWords(text: string): number {
  if (text.trim() === '') return 0;
  const seg = segmenter('word');
  if (seg) {
    let n = 0;
    for (const part of seg.segment(text)) if (part.isWordLike) n += 1;
    return n;
  }
  return text.trim().split(/\s+/).length;
}

export function countCharacters(text: string): number {
  const seg = segmenter('grapheme');
  if (seg) {
    let n = 0;
    for (const part of seg.segment(text)) if (part.segment) n += 1;
    return n;
  }
  return Array.from(text).length;
}

export function countSentences(text: string): number {
  const matches = text.match(/[^.!?۔]+[.!?۔]*/g) ?? [];
  return matches.filter((s) => /[\p{L}\p{N}]/u.test(s)).length;
}

export function countParagraphs(text: string): number {
  return text.split(/\n\s*\n/).filter((p) => p.trim() !== '').length;
}

export function analyzeText(text: string): TextStats {
  const words = countWords(text);
  return {
    words,
    characters: countCharacters(text),
    charactersNoSpaces: countCharacters(text.replace(/\s/g, '')),
    sentences: countSentences(text),
    paragraphs: countParagraphs(text),
    lines: text === '' ? 0 : text.split(/\r\n|\r|\n/).length,
    readingMinutes: words === 0 ? 0 : Math.ceil(words / READING_WPM),
    speakingMinutes: words === 0 ? 0 : Math.ceil(words / SPEAKING_WPM),
  };
}
