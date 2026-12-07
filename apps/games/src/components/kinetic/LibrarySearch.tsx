import type { LibraryFilter } from '../../kinetic/library-model.ts';

type Props = { filter: LibraryFilter; onFilter: (next: LibraryFilter) => void; compact?: boolean };

export function LibrarySearch({ filter, onFilter, compact = false }: Props) {
  return (
    <>
      <label htmlFor="parts-search">Find parts</label>
      <input
        id="parts-search"
        type="search"
        placeholder="Name, material or purpose"
        aria-describedby="parts-search-help"
        value={filter.query}
        onInput={(event) => onFilter({ ...filter, query: event.currentTarget.value })}
      />
      <p id="parts-search-help" hidden={compact}>
        Try “wood”, “cog” or “lift”. Size is shown in scene pixels.
      </p>
    </>
  );
}
