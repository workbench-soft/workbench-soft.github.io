import type { LibraryFilter, LibraryRow } from '../../kinetic/library-model.ts';
import type { LibraryScope } from '../../kinetic/library-preferences.ts';

type Props = { rows: LibraryRow[]; filter: LibraryFilter; scope: LibraryScope; onReset: () => void };

export function MissionPartsSummary({ rows, filter, scope, onReset }: Props) {
  const available = rows.filter((row) => row.allowed && row.available > 0);
  const count = available.reduce((sum, row) => sum + row.available, 0);
  const filtered =
    scope !== 'all' ||
    !!filter.query.trim() ||
    filter.category !== 'all' ||
    filter.availableOnly ||
    filter.showUnavailable;
  return (
    <section class="mission-parts-summary" aria-labelledby="mission-parts-title">
      <h2 id="mission-parts-title">Parts for this task</h2>
      <output aria-live="polite">
        {count} {count === 1 ? 'piece' : 'pieces'} left · {available.length} {available.length === 1 ? 'type' : 'types'}
      </output>
      <p>Select a part, then tap the workbench or drag it into place.</p>
      {filtered && (
        <button type="button" onClick={onReset}>
          Show all task parts
        </button>
      )}
    </section>
  );
}
