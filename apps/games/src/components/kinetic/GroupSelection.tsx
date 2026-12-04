import type { GroupSelectionModel } from '../../kinetic/group-selection-model.ts';

type Props = {
  model: GroupSelectionModel;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onClear: () => void;
};

export function GroupSelection({ model, onToggle, onSelectAll, onClear }: Props) {
  return (
    <div class="group-selection">
      <p id="selection-count" aria-live="polite">
        {model.count} {model.count === 1 ? 'part' : 'parts'} selected
        {model.primary ? (model.count > 1 ? ' · Primary: ' : ' · ') + model.primary : ''}
      </p>
      <div class="two">
        <button id="select-all-parts" disabled={!model.canSelectAll} onClick={onSelectAll}>
          Select all editable
        </button>
        <button id="clear-selection" disabled={!model.count} onClick={onClear}>
          Clear selection
        </button>
      </div>
      <details id="group-selection">
        <summary>Select multiple parts</summary>
        <fieldset aria-label="Parts in selection">
          {model.rows.map((row) => (
            <label key={row.id} class="group-selection-row">
              <input
                type="checkbox"
                data-part-id={row.id}
                checked={row.checked}
                disabled={row.locked}
                onChange={() => onToggle(row.id)}
              />
              <span>{row.label + (row.primary && model.count > 1 ? ' · Primary' : '')}</span>
            </label>
          ))}
        </fieldset>
      </details>
      {model.count > 1 && (
        <p class="group-selection-help">
          Move, copy, duplicate or delete the selected parts together. Select one part to rotate, change settings or
          edit connections. Properties below describe the primary part.
        </p>
      )}
    </div>
  );
}
