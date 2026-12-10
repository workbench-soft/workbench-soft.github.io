import type { LibraryFilter } from '../../kinetic/library-model.ts';
import { libraryCopy } from './library-copy.ts';

type Props = { filter: LibraryFilter; onFilter: (next: LibraryFilter) => void; compact?: boolean };

export function LibrarySearch({ filter, onFilter, compact = false }: Props) {
  const t = libraryCopy();
  return (
    <>
      <label htmlFor="parts-search" lang={t.lang}>
        {t.find}
      </label>
      <input
        id="parts-search"
        type="search"
        placeholder={t.placeholder}
        aria-describedby="parts-search-help"
        value={filter.query}
        onInput={(event) => onFilter({ ...filter, query: event.currentTarget.value })}
      />
      <p id="parts-search-help" hidden={compact} lang={t.lang}>
        {t.searchHelp}
      </p>
    </>
  );
}
