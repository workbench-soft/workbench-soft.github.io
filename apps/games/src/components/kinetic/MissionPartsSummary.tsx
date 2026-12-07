import type { LibraryFilter, LibraryRow } from '../../kinetic/library-model.ts';
import type { LibraryScope } from '../../kinetic/library-preferences.ts';
import { taskPartsFiltered } from '../../kinetic/task-parts-filter.ts';

type Props = { rows: LibraryRow[]; filter: LibraryFilter; scope: LibraryScope; onReset: () => void };

export function MissionPartsSummary({ rows, filter, scope, onReset }: Props) {
  const available = rows.filter((row) => row.allowed && row.available > 0);
  const count = available.reduce((sum, row) => sum + row.available, 0);
  const filtered = taskPartsFiltered(filter, scope);
  return (
    <section class="mission-parts-summary" aria-labelledby="mission-parts-title">
      <h2 id="mission-parts-title">Parts for this task</h2>
      <output aria-live="polite">
        {count} {count === 1 ? 'piece' : 'pieces'} left · {available.length} {available.length === 1 ? 'type' : 'types'}
      </output>
      <p>Choose a part, then tap or drag to place it.</p>
      {filtered && (
        <button type="button" onClick={onReset}>
          Show all task parts
        </button>
      )}
    </section>
  );
}

export function MissionEditReason({ reason }: { reason: string }) {
  return (
    <output id="library-edit-reason" class="mission-parts-reason" lang="en" hidden={!reason}>
      {reason}
    </output>
  );
}
