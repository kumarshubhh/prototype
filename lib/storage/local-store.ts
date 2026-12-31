import { DB_VERSION, STORAGE_KEYS } from '@/constants';
import { createSeedDatabase } from '@/lib/mock-data';
import type { AppDatabase, User } from '@/types';
import type { FontSizeKey } from '@/constants';

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadDatabase(): AppDatabase {
  if (!canUseStorage()) return createSeedDatabase();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.DB);
    if (!raw) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<AppDatabase>;
    if (!parsed || !Array.isArray(parsed.articles)) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    if (parsed.version !== DB_VERSION || !Array.isArray(parsed.broadcasts) || !Array.isArray(parsed.liveUpdates)) {
      const seed = createSeedDatabase();
      const merged: AppDatabase = {
        ...seed,
        ...parsed,
        version: DB_VERSION,
        broadcasts: Array.isArray(parsed.broadcasts) ? parsed.broadcasts : seed.broadcasts,
        liveUpdates: Array.isArray(parsed.liveUpdates) ? parsed.liveUpdates : seed.liveUpdates,
      };
      saveDatabase(merged);
      return merged;
    }
    return parsed as AppDatabase;
  } catch {
    return createSeedDatabase();
  }
}

export function saveDatabase(db: AppDatabase): boolean {
  if (!canUseStorage()) return false;
  try {
    window.localStorage.setItem(STORAGE_KEYS.DB, JSON.stringify(db));
    return true;
  } catch {
    return false;
  }
}

export function clearDatabase(): AppDatabase {
  const seed = createSeedDatabase();
  if (canUseStorage()) {
    window.localStorage.setItem(STORAGE_KEYS.DB, JSON.stringify(seed));
  }
  return seed;
}

export function loadAuthUser(): User | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.AUTH);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function saveAuthUser(user: User | null): void {
  if (!canUseStorage()) return;
  if (!user) {
    window.localStorage.removeItem(STORAGE_KEYS.AUTH);
  } else {
    window.localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(user));
  }
}

export function loadBookmarks(): string[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveBookmarks(ids: string[]): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(ids));
}

export function loadFontSize(): FontSizeKey {
  if (!canUseStorage()) return 'md';
  const raw = window.localStorage.getItem(STORAGE_KEYS.FONT_SIZE);
  if (raw === 'sm' || raw === 'md' || raw === 'lg' || raw === 'xl') return raw;
  return 'md';
}

export function saveFontSize(size: FontSizeKey): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEYS.FONT_SIZE, size);
}
