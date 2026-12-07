import { PARTS, type Kind } from '../shared/machine.ts';

export type LibraryPreferences = { favorites: Kind[]; recent: Kind[] };
export type LibraryScope = 'all' | 'favorites' | 'recent' | 'lesson' | 'basics';
const key = 'kinetic.library-preferences.v1';
const empty = (): LibraryPreferences => ({ favorites: [], recent: [] });

function kinds(value: unknown): Kind[] {
  return Array.isArray(value)
    ? [...new Set(value.filter((item): item is Kind => typeof item === 'string' && Object.hasOwn(PARTS, item)))]
    : [];
}

export function browserStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export function readPreferences(storage?: Pick<Storage, 'getItem'>): LibraryPreferences {
  try {
    const data = JSON.parse(storage?.getItem(key) ?? 'null');
    return { favorites: kinds(data?.favorites), recent: kinds(data?.recent).slice(0, 12) };
  } catch {
    return empty();
  }
}

export function savePreferences(storage: Pick<Storage, 'setItem'> | undefined, value: LibraryPreferences) {
  try {
    storage?.setItem(key, JSON.stringify(value));
  } catch {
    // Keep preferences usable for the current session if storage is unavailable.
  }
}

export function toggleFavorite(value: LibraryPreferences, kind: Kind): LibraryPreferences {
  return {
    ...value,
    favorites: value.favorites.includes(kind)
      ? value.favorites.filter((item) => item !== kind)
      : [...value.favorites, kind],
  };
}

export function rememberPart(value: LibraryPreferences, kind: Kind): LibraryPreferences {
  return { ...value, recent: [kind, ...value.recent.filter((item) => item !== kind)].slice(0, 12) };
}
