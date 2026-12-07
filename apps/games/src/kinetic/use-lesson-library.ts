import { useEffect, useState } from 'preact/hooks';
import { defaultLibraryFilter, type LibraryFilter } from './library-model.ts';
import type { LibraryScope } from './library-preferences.ts';
import { tutorialLibrary } from './tutorial-library.ts';
import { availableCollection, collectionForFilter } from './basic-parts.ts';

/** Practice and new blank workshops have curated collections, without inherited filters. */
export function useLessonLibrary(room: string, sandbox = false, preferBasics = false) {
  const [filter, storeFilter] = useState(defaultLibraryFilter);
  const [chosenScope, storeScope] = useState<LibraryScope>(preferBasics ? 'basics' : 'lesson');
  const lesson = tutorialLibrary.value;
  const guided = lesson?.room === room ? lesson : undefined;
  const lessonRoom = guided?.room;
  useEffect(() => {
    if (lessonRoom) {
      storeScope('lesson');
      storeFilter(defaultLibraryFilter);
    }
  }, [lessonRoom]);
  const scope = availableCollection(chosenScope, !!guided, sandbox);
  const setFilter = (next: LibraryFilter) => {
    const collection = collectionForFilter(scope, next);
    if (collection !== scope) storeScope(collection);
    storeFilter(next);
  };
  const setScope = (next: LibraryScope) => {
    storeScope(next);
    if (next === 'basics') storeFilter(defaultLibraryFilter);
  };
  const switchBasics = () => {
    storeScope(scope === 'basics' ? 'all' : 'basics');
    storeFilter(defaultLibraryFilter);
  };
  return { filter, setFilter, scope, setScope, guided, switchBasics };
}
