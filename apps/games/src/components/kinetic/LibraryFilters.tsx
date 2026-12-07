import { useState } from 'preact/hooks';
import type { LibraryScope } from '../../kinetic/library-preferences.ts';
import { libraryOptionsCopy } from '../../kinetic/library-options-copy.ts';
import { LibraryOptions, type LibraryOptionsProps } from './LibraryOptions.tsx';
import { LibrarySearch } from './LibrarySearch.tsx';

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
      {!props.compactOptions && <LibrarySearch filter={filter} onFilter={onFilter} />}
      <details
        id="library-options"
        class="library-options"
        open={!collapsible || expanded}
        onToggle={(event) => {
          if (collapsible) setExpanded(event.currentTarget.open);
        }}
      >
        <summary hidden={!collapsible} lang={props.compactOptions ? 'en' : copy.lang}>
          {props.compactOptions ? 'Find or filter parts' : copy.options}
        </summary>
        {props.compactOptions && <LibrarySearch filter={filter} onFilter={onFilter} compact />}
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
