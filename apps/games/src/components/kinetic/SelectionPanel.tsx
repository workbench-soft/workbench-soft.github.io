import type { SelectionDetails, SelectionOption } from '../../kinetic/selection-model.ts';
import type { GroupSelectionModel } from '../../kinetic/group-selection-model.ts';
import { GroupSelection } from './GroupSelection.tsx';
import { SelectedPartCard } from './SelectedPartCard.tsx';
import type { SelectionContext, SelectionContextAction } from '../../kinetic/selection-context-model.ts';

type Props = {
  options: SelectionOption[];
  selected: string;
  details: SelectionDetails | null;
  onSelect: (id: string) => void;
  group: GroupSelectionModel;
  context?: SelectionContext | null;
  onContextAction?: (action: SelectionContextAction) => void;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onClear: () => void;
};

export function SelectionPanel({
  options,
  selected,
  details,
  onSelect,
  group,
  context,
  onContextAction,
  ...actions
}: Props) {
  return (
    <>
      <label class="picker-label" htmlFor="part-picker">
        Select a placed part
      </label>
      <select
        id="part-picker"
        aria-label="Select a placed part"
        value={selected}
        onChange={(e) => onSelect(e.currentTarget.value)}
      >
        <option value="">Choose a part</option>
        {options.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
      {details && context && onContextAction ? (
        <SelectedPartCard model={context} details={details} onAction={onContextAction} />
      ) : (
        <p id="selection">{details ? details.name + (details.locked ? ' (locked)' : '') : 'No part selected'}</p>
      )}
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
