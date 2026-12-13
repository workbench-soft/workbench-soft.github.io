import type { Kind } from '../shared/machine.ts';
import { libraryOrder, type LibraryFilter, type LibraryRow } from './library-model.ts';
import type { LibraryPreferences, LibraryScope } from './library-preferences.ts';
import { workshopActionsCopy } from './workshop-actions-copy.ts';

export const basicPartKinds = ['ball', 'ramp', 'beam', 'domino', 'crate', 'wheel', 'cushion', 'paddle'] as const;
const basics = new Set<Kind>(basicPartKinds);

export function availableCollection(scope: LibraryScope, hasLesson: boolean, sandbox: boolean): LibraryScope {
  if ((scope === 'lesson' && !hasLesson) || (scope === 'basics' && !sandbox)) return 'all';
  return scope;
}

export function collectionForFilter(scope: LibraryScope, filter: LibraryFilter): LibraryScope {
  return scope === 'basics' && filter.query.trim() ? 'all' : scope;
}

export function collectionKinds(scope: LibraryScope, preferences: LibraryPreferences, lesson?: readonly Kind[]) {
  if (scope === 'all') return null;
  if (scope === 'basics') return basics;
  return new Set(scope === 'lesson' ? lesson : preferences[scope]);
}

export function collectionOrder(rows: LibraryRow[], scope: LibraryScope, preferences: LibraryPreferences) {
  return libraryOrder(rows, scope === 'recent' ? preferences.recent : scope === 'basics' ? basicPartKinds : []);
}

export function collectionEmpty(scope: LibraryScope, preferences: LibraryPreferences) {
  if (scope === 'favorites' && !preferences.favorites.length) return workshopActionsCopy().emptyFavorites;
  if (scope === 'recent' && !preferences.recent.length) return workshopActionsCopy().emptyRecent;
  return workshopActionsCopy().emptyMatch;
}
