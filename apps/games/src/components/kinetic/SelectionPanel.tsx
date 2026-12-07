import type { SelectionDetails, SelectionOption } from '../../kinetic/selection-model.ts';
import { SelectedPartCard } from './SelectedPartCard.tsx';
import type { SelectionContext, SelectionContextAction } from '../../kinetic/selection-context-model.ts';

type Props = {
  options: SelectionOption[];
  selected: string;
  details: SelectionDetails | null;
  onSelect: (id: string) => void;
  context?: SelectionContext | null;
  onContextAction?: (action: SelectionContextAction) => void;
};

export function SelectionPanel({ options, selected, details, onSelect, context, onContextAction }: Props) {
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
    </>
  );
}
