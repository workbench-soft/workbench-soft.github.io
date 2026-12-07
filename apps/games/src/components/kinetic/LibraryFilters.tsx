import { useState } from 'preact/hooks';
import type { LibraryFilter } from '../../kinetic/library-model.ts';
import type { LibraryScope } from '../../kinetic/library-preferences.ts';
import { libraryOptionsCopy } from '../../kinetic/library-options-copy.ts';
import { LibraryOptions, type LibraryOptionsProps } from './LibraryOptions.tsx';

export function LibraryFilters(props: LibraryOptionsProps) {
  const { filter, scope, onFilter, onScope } = props;
  const copy = libraryOptionsCopy();
  const [expanded, setExpanded] = useState(false);
  const basic = scope === 'basics';
  return (
    <div class="library-filter">
      <label htmlFor="parts-search">Find parts</label>
      <input
        id="parts-search"
        type="search"
        placeholder="Name, material or purpose"
        aria-describedby="parts-search-help"
        value={filter.query}
        onInput={(event) => onFilter({ ...filter, query: event.currentTarget.value })}
      />
      <p id="parts-search-help">Try “wood”, “cog” or “lift”. Size is shown in scene pixels.</p>
      <details
        id="library-options"
        class="library-options"
        open={!basic || expanded}
        onToggle={(event) => {
          if (basic) setExpanded(event.currentTarget.open);
        }}
      >
        <summary hidden={!basic} lang={copy.lang}>
          {copy.options}
        </summary>
        <LibraryOptions
          {...props}
          onScope={(next: LibraryScope) => {
            if (next === 'basics') setExpanded(true);
            onScope(next);
          }}
        />
      </details>
    </div>
  );
}
