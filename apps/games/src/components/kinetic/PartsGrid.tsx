import { useState } from 'preact/hooks';
import type { Kind } from '../../shared/machine.ts';
import { libraryMatches, type LibraryFilter, type LibraryRow } from '../../kinetic/library-model.ts';
import { PartTile } from './PartTile.tsx';
import {
  browserStorage,
  readPreferences,
  rememberPart,
  savePreferences,
  toggleFavorite,
  type LibraryScope,
} from '../../kinetic/library-preferences.ts';

type Props = {
  rows: LibraryRow[];
  selected: Kind | null;
  canEdit: boolean;
  onSelect: (kind: Kind) => void;
};

export function PartsGrid({ rows, selected, canEdit, onSelect }: Props) {
  const [filter, setFilter] = useState<LibraryFilter>({ query: '', category: 'all', availableOnly: false });
  const [preferences, setPreferences] = useState(() => readPreferences(browserStorage()));
  const [scope, setScope] = useState<LibraryScope>('all');
  const allowedKinds = scope === 'all' ? null : new Set(preferences[scope]);
  const visible = rows.filter((row) => libraryMatches(row, filter) && (!allowedKinds || allowedKinds.has(row.kind)));
  const ordered =
    scope === 'recent'
      ? [...rows].sort((a, b) => preferences.recent.indexOf(a.kind) - preferences.recent.indexOf(b.kind))
      : rows;
  const remember = (kind: Kind) => {
    const next = rememberPart(preferences, kind);
    setPreferences(next);
    savePreferences(browserStorage(), next);
    onSelect(kind);
  };
  const favorite = (kind: Kind) => {
    const next = toggleFavorite(preferences, kind);
    setPreferences(next);
    savePreferences(browserStorage(), next);
  };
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
        <select
          aria-label="Part collection"
          value={scope}
          onChange={(e) => setScope(e.currentTarget.value as LibraryScope)}
        >
          <option value="all">All parts</option>
          <option value="favorites">Favorites</option>
          <option value="recent">Recent</option>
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
        {ordered.map((row) => (
          <PartTile
            key={row.kind}
            row={row}
            selected={selected === row.kind}
            favorite={preferences.favorites.includes(row.kind)}
            visible={visibleKinds.has(row.kind)}
            canEdit={canEdit}
            onSelect={remember}
            onFavorite={favorite}
          />
        ))}
        {!visible.length && <output>No matching parts. Change the filters.</output>}
      </div>
    </>
  );
}
