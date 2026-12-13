import { expandedLibrary } from '../../kinetic/library-presentation.ts';
import { libraryCopy } from './library-copy.ts';

export function LibraryExpansion() {
  const t = libraryCopy();
  const expanded = expandedLibrary.value;
  return (
    <button
      id="expand-library"
      type="button"
      lang={t.lang}
      aria-label={t.findOrFilter}
      aria-expanded={expanded}
      aria-controls="library-options"
      onClick={() => {
        expandedLibrary.value = !expanded;
      }}
    >
      <span aria-hidden="true">{expanded ? '−' : '+'}</span>
    </button>
  );
}
