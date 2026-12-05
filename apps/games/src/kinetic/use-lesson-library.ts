import { useEffect, useState } from 'preact/hooks';
import { defaultLibraryFilter } from './library-model.ts';
import type { LibraryScope } from './library-preferences.ts';
import { tutorialLibrary } from './tutorial-library.ts';

/** A new practice starts with its own useful parts, without inherited search filters. */
export function useLessonLibrary(room: string) {
  const [filter, setFilter] = useState(defaultLibraryFilter);
  const [chosenScope, setScope] = useState<LibraryScope>('lesson');
  const lesson = tutorialLibrary.value;
  const guided = lesson?.room === room ? lesson : undefined;
  const lessonRoom = guided?.room;
  useEffect(() => {
    if (lessonRoom) {
      setScope('lesson');
      setFilter(defaultLibraryFilter);
    }
  }, [lessonRoom]);
  const scope = chosenScope === 'lesson' && !guided ? 'all' : chosenScope;
  return { filter, setFilter, scope, setScope, guided };
}
