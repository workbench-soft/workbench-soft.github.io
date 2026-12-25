import type { LibraryFilter, LibraryRow } from '../../kinetic/library-model.ts';
import type { LibraryScope } from '../../kinetic/library-preferences.ts';
import { taskPartsFiltered } from '../../kinetic/task-parts-filter.ts';
import { countText } from './count-text.ts';
import { missionCopy } from './mission-copy.ts';

type Props = { rows: LibraryRow[]; filter: LibraryFilter; scope: LibraryScope; onReset: () => void };

export function MissionPartsSummary({ rows, filter, scope, onReset }: Props) {
  const available = rows.filter((row) => row.allowed && row.available > 0);
  const count = available.reduce((sum, row) => sum + row.available, 0);
  const filtered = taskPartsFiltered(filter, scope);
  const t = missionCopy();
  return (
    <section class="mission-parts-summary" aria-labelledby="mission-parts-title" lang={t.lang}>
      <h2 id="mission-parts-title">{t.taskParts}</h2>
      <output aria-live="polite">
        {countText(t.lang, count, t.piecesLeft)} · {countText(t.lang, available.length, t.types)}
      </output>
      <p>{t.taskHint}</p>
      {filtered && (
        <button type="button" onClick={onReset}>
          {t.allTaskParts}
        </button>
      )}
    </section>
  );
}

export function MissionEditReason({ reason }: { reason: string }) {
  return (
    <output id="library-edit-reason" aria-live="off" class="mission-parts-reason" lang="en" hidden={!reason}>
      {reason}
    </output>
  );
}
