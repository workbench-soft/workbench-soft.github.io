import type { LibraryFilter } from './library-model.ts';
import type { LibraryScope } from './library-preferences.ts';

export function taskPartsFiltered(filter: LibraryFilter, scope: LibraryScope) {
  return (
    scope !== 'all' ||
    !!filter.query.trim() ||
    filter.category !== 'all' ||
    filter.availableOnly ||
    filter.showUnavailable
  );
}
