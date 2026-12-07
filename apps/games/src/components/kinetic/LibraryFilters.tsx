import { useState } from 'preact/hooks';
import type { LibraryScope } from '../../kinetic/library-preferences.ts';
import { libraryOptionsCopy } from '../../kinetic/library-options-copy.ts';
import { LibraryOptions, type LibraryOptionsProps } from './LibraryOptions.tsx';

export function LibraryFilters(props: LibraryOptionsProps) {
  const [expanded, setExpanded] = useState(false);
  return <LibraryFiltersView {...props} expanded={expanded} setExpanded={setExpanded} />;
}

type ViewProps = LibraryOptionsProps & { expanded: boolean; setExpanded: (value: boolean) => void };

export function LibraryFiltersView(props: ViewProps) {
  const { filter, scope, onFilter, onScope, expanded, setExpanded } = props;
  const copy = libraryOptionsCopy();
  const basic = scope === 'basics';
  const collapsible = basic || !!props.compactOptions;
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
      <p id="parts-search-help" hidden={props.compactOptions}>
        Try “wood”, “cog” or “lift”. Size is shown in scene pixels.
      </p>
      <details
        id="library-options"
        class="library-options"
        open={!collapsible || expanded}
        onToggle={(event) => {
          if (collapsible) setExpanded(event.currentTarget.open);
        }}
      >
        <summary hidden={!collapsible} lang={copy.lang}>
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
