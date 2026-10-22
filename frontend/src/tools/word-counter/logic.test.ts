import { describe, expect, it } from 'vitest';
import { analyzeText, countParagraphs, countSentences, countWords } from './logic';

describe('analyzeText', () => {
  it('returns zeros for empty text', () => {
    expect(analyzeText('')).toEqual({
      words: 0, characters: 0, charactersNoSpaces: 0, sentences: 0, paragraphs: 0, lines: 0, readingMinutes: 0, speakingMinutes: 0,
    });
  });
  it('counts a simple sentence', () => {
    const s = analyzeText('Hello world. How are you?');
    expect(s.words).toBe(5);
    expect(s.characters).toBe(25);
    expect(s.charactersNoSpaces).toBe(21);
    expect(s.sentences).toBe(2);
  });
  it('rounds reading time up', () => {
    const text = Array.from({ length: 201 }, () => 'word').join(' ');
    expect(analyzeText(text).readingMinutes).toBe(2);
  });
});

describe('countWords', () => {
  it('handles extra whitespace', () => {
    expect(countWords('  one   two\nthree  ')).toBe(3);
  });
  it('counts Urdu words', () => {
    expect(countWords('پاکستان زندہ باد')).toBe(3);
  });
});

describe('countSentences', () => {
  it('counts the Urdu full stop', () => {
    expect(countSentences('یہ پہلا جملہ ہے۔ یہ دوسرا ہے۔')).toBe(2);
  });
  it('ignores punctuation-only fragments', () => {
    expect(countSentences('...')).toBe(0);
  });
});

describe('countParagraphs', () => {
  it('splits on blank lines', () => {
    expect(countParagraphs('a\n\nb\n\n\nc')).toBe(3);
  });
});
