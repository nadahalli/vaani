import type { SrsItem, SrsQuality, NewVocabItem } from '../data/types.ts';
import { db } from '../data/db.ts';
import { calculateSrs, createSrsItem } from '../core/srs.ts';

const LEARNED_THRESHOLD_DAYS = 21;

export class SrsState {
  async getDueItems(profileId: number, limit?: number): Promise<SrsItem[]> {
    const now = Date.now();
    let query = db.srsItems
      .where('[profileId+dueAt]')
      .between([profileId, 0], [profileId, now], true, true);

    if (limit !== undefined) {
      query = query.limit(limit);
    }

    return query.toArray();
  }

  async updateItem(item: SrsItem, quality: SrsQuality): Promise<void> {
    const updates = calculateSrs(item, quality);
    if (item.id === undefined) return;
    await db.srsItems.update(item.id, updates);
  }

  async createItemsFromLesson(profileId: number, newVocab: NewVocabItem[]): Promise<void> {
    const existing = await db.srsItems
      .where('profileId')
      .equals(profileId)
      .toArray();

    const existingLemmas = new Set(existing.map((item) => item.lemma));

    const toAdd = newVocab
      .filter((v) => !existingLemmas.has(v.lemma))
      .map((v) => createSrsItem(profileId, v));

    if (toAdd.length > 0) {
      await db.srsItems.bulkAdd(toAdd);
    }
  }

  async getStats(profileId: number): Promise<{ total: number; due: number; learned: number }> {
    const all = await db.srsItems
      .where('profileId')
      .equals(profileId)
      .toArray();

    const now = Date.now();
    const due = all.filter((item) => item.dueAt <= now).length;
    const learned = all.filter((item) => item.interval >= LEARNED_THRESHOLD_DAYS).length;

    return { total: all.length, due, learned };
  }
}
