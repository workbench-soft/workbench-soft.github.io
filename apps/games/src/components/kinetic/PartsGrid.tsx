import { useState } from 'preact/hooks';
import { PARTS, type Kind } from '../../shared/machine.ts';
import { libraryMatches, type LibraryFilter, type LibraryRow } from '../../kinetic/library-model.ts';
import { PartIcon } from './PartIcon.tsx';

type Props = {
  rows: LibraryRow[];
  selected: Kind | null;
  canEdit: boolean;
  onSelect: (kind: Kind) => void;
};

export function PartsGrid({ rows, selected, canEdit, onSelect }: Props) {
  const [filter, setFilter] = useState<LibraryFilter>({ query: '', category: 'all', availableOnly: false });
  const visible = rows.filter((row) => libraryMatches(row, filter));
  const visibleKinds = new Set(visible.map((row) => row.kind));
  return (
    <>
      <div class="library-filter">
        <label htmlFor="parts-search">Find parts</label>
        <input
          id="parts-search"
          type="search"
          placeholder="Search parts"
          value={filter.query}
          onInput={(e) => setFilter((old) => ({ ...old, query: e.currentTarget.value }))}
        />
        <select
          aria-label="Part category"
          value={filter.category}
          onChange={(e) => setFilter((old) => ({ ...old, category: e.currentTarget.value }))}
        >
          <option value="all">All categories</option>
          <option value="Payload">Payload</option>
          <option value="Structure">Structure</option>
          <option value="Power">Power</option>
        </select>
        <label class="available-filter">
          <input
            type="checkbox"
            checked={filter.availableOnly}
            onChange={(e) => setFilter((old) => ({ ...old, availableOnly: e.currentTarget.checked }))}
          />
          Available only
        </label>
      </div>
      <div class="parts">
        {rows.map(({ kind, available, label }) => (
          <button
            key={kind}
            class="part"
            data-kind={kind}
            aria-pressed={selected === kind}
            aria-label={PARTS[kind].name + ', ' + label}
            title={PARTS[kind].detail ?? PARTS[kind].name}
            hidden={!visibleKinds.has(kind)}
            disabled={!canEdit || available === 0}
            onClick={() => onSelect(kind)}
          >
            <PartIcon kind={kind} />
            <span>{PARTS[kind].name}</span>
            <small data-stock>{label}</small>
          </button>
        ))}
        {!visible.length && <output>No matching parts. Change the filters.</output>}
      </div>
    </>
  );
}
