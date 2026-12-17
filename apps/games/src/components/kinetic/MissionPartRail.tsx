import { useState } from 'preact/hooks';
import type { Kind } from '../../shared/machine.ts';
import type { LibraryRow } from '../../kinetic/library-model.ts';
import { partName } from '../../kinetic/part-name.ts';
import { closeCompactPanels, focusWorkbench } from '../../kinetic/panel-ui.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { PartIcon } from './PartIcon.tsx';
import { PartLibraryInfo } from './PartLibraryInfo.tsx';
import { MissionEditReason } from './MissionPartsSummary.tsx';
import { partsPanelCopy } from './parts-panel-copy.ts';

type Props = {
  rows: LibraryRow[];
  selected: Kind | null;
  canEdit: boolean;
  onSelect: (kind: Kind) => void;
  reason: string;
};

export function MissionPartRail({ rows, selected, canEdit, onSelect, reason }: Props) {
  const [info, setInfo] = useState<Kind | null>(null);
  const available = rows.filter((row) => row.allowed);
  const detail = available.find((row) => row.kind === info);
  const t = partsPanelCopy();
  return (
    <div class="mission-part-rail">
      <fieldset class="mission-part-rail-list" aria-label={t.parts}>
        {available.map((row) => {
          const name = partName(row.kind);
          const about = fill(t.aboutNamed, { name });
          return (
            <div class="mission-part-rail-item" key={row.kind}>
              <button
                type="button"
                class="mission-part-choice"
                data-kind={row.kind}
                aria-label={name + ': ' + row.available}
                title={name + ' — ' + row.label}
                aria-pressed={selected === row.kind}
                disabled={!canEdit || row.available === 0}
                onClick={(event) => {
                  if (!canEdit || row.available === 0) return;
                  setInfo(null);
                  onSelect(row.kind);
                  closeCompactPanels(true);
                  if (event.detail === 0) focusWorkbench();
                }}
              >
                <PartIcon kind={row.kind} />
                <small data-stock>{row.available}</small>
              </button>
              <button
                type="button"
                class="mission-part-about"
                aria-label={about}
                title={about}
                aria-expanded={info === row.kind}
                aria-controls={info === row.kind ? 'mission-part-detail' : undefined}
                onClick={() => setInfo(info === row.kind ? null : row.kind)}
              >
                <span aria-hidden="true">ⓘ</span>
              </button>
            </div>
          );
        })}
      </fieldset>
      {detail && (
        <section id="mission-part-detail" aria-label={partName(detail.kind)}>
          <strong>{partName(detail.kind)}</strong>
          <PartLibraryInfo kind={detail.kind} descriptionOnly />
        </section>
      )}
      <MissionEditReason reason={reason} />
    </div>
  );
}
