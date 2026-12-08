import type { SelectionDetails } from '../../kinetic/selection-model.ts';
import type { GroupSelectionModel } from '../../kinetic/group-selection-model.ts';
import { GroupSelection } from './GroupSelection.tsx';

type Props = {
  details: SelectionDetails | null;
  group: GroupSelectionModel;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onClear: () => void;
};

export function SelectionDetailsPanel({ details, group, ...actions }: Props) {
  return (
    <>
      <GroupSelection model={group} {...actions} />
      {details && (
        <details id="part-properties" class="part-properties">
          <summary>Physical properties</summary>
          <dl>
            <div>
              <dt>Size</dt>
              <dd>{details.size}</dd>
            </div>
            <div>
              <dt>Movement</dt>
              <dd>{details.movement}</dd>
            </div>
            <div>
              <dt>Friction</dt>
              <dd>{details.friction}</dd>
            </div>
            <div>
              <dt>Restitution</dt>
              <dd>{details.restitution}</dd>
            </div>
          </dl>
        </details>
      )}
    </>
  );
}
