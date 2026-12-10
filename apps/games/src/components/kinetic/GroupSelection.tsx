import type { GroupSelectionModel } from '../../kinetic/group-selection-model.ts';
import { editToolsCopy, selectionSummary } from './edit-tools-copy.ts';

type Props = {
  model: GroupSelectionModel;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onClear: () => void;
};

export function GroupSelection({ model, onToggle, onSelectAll, onClear }: Props) {
  const copy = editToolsCopy();
  return (
    <div class="group-selection">
      <p id="selection-count" aria-live="polite">
        {selectionSummary(model.count, model.primary, copy.lang)}
      </p>
      <div class="two">
        <button id="select-all-parts" disabled={!model.canSelectAll} onClick={onSelectAll}>
          {copy.selectAll}
        </button>
        <button id="clear-selection" disabled={!model.count} onClick={onClear}>
          {copy.clearSelection}
        </button>
      </div>
      <details id="group-selection">
        <summary>{copy.selectMultiple}</summary>
        <fieldset aria-label={copy.partsInSelection}>
          {model.rows.map((row) => (
            <label key={row.id} class="group-selection-row">
              <input
                type="checkbox"
                data-part-id={row.id}
                checked={row.checked}
                disabled={row.locked}
                onChange={() => onToggle(row.id)}
              />
              <span>{row.label + (row.primary && model.count > 1 ? ' · ' + copy.primary : '')}</span>
            </label>
          ))}
        </fieldset>
      </details>
      {model.count > 1 && <p class="group-selection-help">{copy.groupHelp}</p>}
    </div>
  );
}
