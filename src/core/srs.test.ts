import { describe, it, expect } from 'vitest';
import { calculateSrs, createSrsItem } from './srs.ts';
import type { SrsItem } from '../data/types.ts';

function makeSrsItem(overrides: Partial<SrsItem> = {}): SrsItem {
  return {
    id: 1,
    profileId: 1,
    lemma: 'Hund',
    example: 'Der Hund ist groß.',
    translation: 'dog',
    easeFactor: 2.5,
    interval: 1,
    repetitions: 0,
    dueAt: Date.now(),
    lastReviewedAt: Date.now() - 86_400_000,
    ...overrides,
  };
}

describe('calculateSrs', () => {
  it('increases interval on quality 5', () => {
    const item = makeSrsItem({ repetitions: 2, interval: 6, easeFactor: 2.5 });
    const result = calculateSrs(item, 5);
    expect(result.repetitions).toBe(3);
    expect(result.interval).toBe(15); // round(6 * 2.5)
    expect(result.easeFactor).toBeGreaterThan(2.5);
    expect(result.dueAt).toBeGreaterThan(Date.now());
  });

  it('resets on quality 1', () => {
    const item = makeSrsItem({ repetitions: 5, interval: 30, easeFactor: 2.5 });
    const result = calculateSrs(item, 1);
    expect(result.repetitions).toBe(0);
    expect(result.interval).toBe(1);
    expect(result.easeFactor).toBe(2.5); // unchanged on failure
  });

  it('gives interval=1 on first success, interval=6 on second', () => {
    const item = makeSrsItem({ repetitions: 0 });
    const first = calculateSrs(item, 3);
    expect(first.repetitions).toBe(1);
    expect(first.interval).toBe(1);

    const item2 = makeSrsItem({ ...first, repetitions: 1 });
    const second = calculateSrs(item2, 3);
    expect(second.repetitions).toBe(2);
    expect(second.interval).toBe(6);
  });

  it('enforces easeFactor minimum of 1.3', () => {
    // quality=3 with a low easeFactor should not drop below 1.3
    const item = makeSrsItem({ easeFactor: 1.3, repetitions: 3, interval: 10 });
    const result = calculateSrs(item, 3);
    expect(result.easeFactor).toBeGreaterThanOrEqual(1.3);
  });
});

describe('createSrsItem', () => {
  it('returns correct defaults', () => {
    const item = createSrsItem(42, {
      lemma: 'Katze',
      example: 'Die Katze schläft.',
      translation: 'cat',
    });
    expect(item.profileId).toBe(42);
    expect(item.lemma).toBe('Katze');
    expect(item.easeFactor).toBe(2.5);
    expect(item.interval).toBe(1);
    expect(item.repetitions).toBe(0);
    expect(item.dueAt).toBeGreaterThan(Date.now() - 1000);
    expect(item.lastReviewedAt).toBe(0);
  });
});
