import Dexie, { type EntityTable } from 'dexie';
import type { Profile, SrsItem, Lesson } from './types.ts';

const db = new Dexie('vaani') as Dexie & {
  profiles: EntityTable<Profile, 'id'>;
  srsItems: EntityTable<SrsItem, 'id'>;
  lessons: EntityTable<Lesson, 'id'>;
};

db.version(1).stores({
  profiles: '++id, name',
  srsItems: '++id, profileId, dueAt, lemma, [profileId+dueAt]',
  lessons: '++id, profileId, nodeId, scheduledDate, [profileId+nodeId], [profileId+completed]',
});

export { db };
