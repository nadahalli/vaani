import type { Profile, Screen, CurriculumNodeId } from '../data/types.ts';
import { db } from '../data/db.ts';

export class AppState {
  currentScreen: Screen = 'onboarding';
  currentProfile: Profile | null = null;
  listeners: Set<() => void> = new Set();

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(): void {
    for (const fn of this.listeners) fn();
  }

  async init(): Promise<void> {
    const profile = await db.profiles.toCollection().first();
    if (profile) {
      this.currentProfile = profile;
      this.currentScreen = 'dashboard';
    } else {
      this.currentScreen = 'onboarding';
    }
    this.notify();
  }

  async createProfile(
    name: string,
    topics: string[],
    assessedLevel: CurriculumNodeId,
  ): Promise<Profile> {
    const profile: Profile = {
      name,
      topics,
      assessedLevel,
      currentNode: assessedLevel,
      knownWords: [],
      createdAt: Date.now(),
    };

    const id = await db.profiles.add(profile);
    profile.id = id;
    this.currentProfile = profile;
    this.currentScreen = 'dashboard';
    this.notify();
    return profile;
  }

  navigate(screen: Screen): void {
    this.currentScreen = screen;
    window.location.hash = screen;
    this.notify();
  }

  async updateProfile(updates: Partial<Profile>): Promise<void> {
    if (!this.currentProfile?.id) return;
    await db.profiles.update(this.currentProfile.id, updates);
    Object.assign(this.currentProfile, updates);
    this.notify();
  }
}
