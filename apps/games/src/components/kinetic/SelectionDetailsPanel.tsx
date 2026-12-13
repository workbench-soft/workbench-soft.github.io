import type { SelectionDetails } from '../../kinetic/selection-model.ts';
import type { GroupSelectionModel } from '../../kinetic/group-selection-model.ts';
import { GroupSelection } from './GroupSelection.tsx';
import { selectionPanelCopy } from './selection-panel-copy.ts';

type Props = {
  details: SelectionDetails | null;
  group: GroupSelectionModel;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onClear: () => void;
};

export function SelectionDetailsPanel({ details, group, ...actions }: Props) {
  const t = selectionPanelCopy();
  return (
    <>
      <GroupSelection model={group} {...actions} />
      {details && (
        <details id="part-properties" class="part-properties" lang={t.lang}>
          <summary>{t.properties}</summary>
          <dl>
            <div>
              <dt>{t.size}</dt>
              <dd>{details.size}</dd>
            </div>
            <div>
              <dt>{t.movement}</dt>
              <dd>{details.movement}</dd>
            </div>
            <div>
              <dt>{t.friction}</dt>
              <dd>{details.friction}</dd>
            </div>
            <div>
              <dt>{t.restitution}</dt>
              <dd>{details.restitution}</dd>
            </div>
          </dl>
        </details>
      )}
    </>
  );
}
