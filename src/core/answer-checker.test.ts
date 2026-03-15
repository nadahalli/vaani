import { describe, it, expect } from 'vitest';
import { checkAnswer, levenshtein } from './answer-checker.ts';

describe('levenshtein', () => {
  it('returns 0 for identical strings', () => {
    expect(levenshtein('abc', 'abc')).toBe(0);
  });

  it('returns correct distance', () => {
    expect(levenshtein('kitten', 'sitten')).toBe(1);
    expect(levenshtein('Hund', 'Hand')).toBe(1);
  });
});

describe('checkAnswer', () => {
  it('returns exact match with quality 5', () => {
    const result = checkAnswer('Hund', 'Hund');
    expect(result.correct).toBe(true);
    expect(result.quality).toBe(5);
  });

  it('is case-insensitive by default', () => {
    const result = checkAnswer('hund', 'Hund');
    expect(result.correct).toBe(true);
    expect(result.quality).toBe(5);
  });

  it('respects caseSensitive option', () => {
    const result = checkAnswer('hund', 'Hund', { caseSensitive: true });
    // 'hund' vs 'Hund' = distance 1, so close
    expect(result.correct).toBe(false);
    expect(result.close).toBe(true);
    expect(result.quality).toBe(4);
  });

  it('accepts umlaut substitution (ue -> ü)', () => {
    const result = checkAnswer('Muetter', 'Mütter');
    expect(result.correct).toBe(true);
    expect(result.quality).toBe(5);
  });

  it('accepts umlaut substitution (ä -> ae)', () => {
    const result = checkAnswer('Mädchen', 'Maedchen');
    expect(result.correct).toBe(true);
    expect(result.quality).toBe(5);
  });

  it('returns close match with quality 4 for Levenshtein distance 1', () => {
    const result = checkAnswer('Hunc', 'Hund');
    expect(result.correct).toBe(false);
    expect(result.close).toBe(true);
    expect(result.quality).toBe(4);
  });

  it('returns wrong with quality 1 for distant answers', () => {
    const result = checkAnswer('Katze', 'Hund');
    expect(result.correct).toBe(false);
    expect(result.close).toBe(false);
    expect(result.quality).toBe(1);
  });
});
