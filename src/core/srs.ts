import type { SrsItem, SrsQuality } from '../data/types.ts';

const DAY_MS = 86_400_000;

export function calculateSrs(
  item: SrsItem,
  quality: SrsQuality,
): Pick<SrsItem, 'easeFactor' | 'interval' | 'repetitions' | 'dueAt' | 'lastReviewedAt'> {
  const now = Date.now();
  const q = quality;

  if (q < 3) {
    return {
      easeFactor: item.easeFactor,
      interval: 1,
      repetitions: 0,
      dueAt: now + DAY_MS,
      lastReviewedAt: now,
    };
  }

  const newReps = item.repetitions + 1;

  let interval: number;
  if (newReps === 1) {
    interval = 1;
  } else if (newReps === 2) {
    interval = 6;
  } else {
    interval = Math.round(item.interval * item.easeFactor);
  }

  const ef = Math.max(
    1.3,
    item.easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)),
  );

  return {
    easeFactor: ef,
    interval,
    repetitions: newReps,
    dueAt: now + interval * DAY_MS,
    lastReviewedAt: now,
  };
}

export function createSrsItem(
  profileId: number,
  vocab: { lemma: string; example: string; translation: string },
): Omit<SrsItem, 'id'> {
  return {
    profileId,
    lemma: vocab.lemma,
    example: vocab.example,
    translation: vocab.translation,
    easeFactor: 2.5,
    interval: 1,
    repetitions: 0,
    dueAt: Date.now() + DAY_MS,
    lastReviewedAt: 0,
  };
}
