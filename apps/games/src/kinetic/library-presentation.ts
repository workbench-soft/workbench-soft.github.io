import { signal } from '@preact/signals';
import type { Kind } from '../shared/machine.ts';
import { basicPartKinds } from './basic-parts.ts';
import type { LibraryPreferences } from './library-preferences.ts';

// The editor shell and the independently mounted library share panel presentation.
export const compactLibrary = signal(false);
export const expandedLibrary = signal(false);

export function quickLibraryKinds(preferences: LibraryPreferences) {
  return new Set<Kind>([...preferences.recent, ...preferences.favorites, ...basicPartKinds]);
}
