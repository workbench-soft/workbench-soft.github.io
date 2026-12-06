import type { LinkOption } from '../../kinetic/link-model.ts';

type Props = {
  options: LinkOption[];
  selected: string;
  enabled: boolean;
  reason: string;
  onSelect: (id: string) => void;
  onRemove: () => void;
};

export function ConnectionPicker({ options, selected, enabled, reason, onSelect, onRemove }: Props) {
  return (
    <>
      <label htmlFor="connection-picker">Connections of selected part</label>
      <select
        id="connection-picker"
        value={selected}
        disabled={!enabled || !options.length}
        onChange={(e) => onSelect(e.currentTarget.value)}
      >
        <option value="">Choose a connection</option>
        {options.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
      <button
        id="unlink-selected"
        aria-disabled={!enabled || !selected || undefined}
        aria-describedby="connection-remove-reason"
        onClick={onRemove}
      >
        Remove selected connection
      </button>
      <p id="connection-remove-reason" hidden={!reason}>
        {reason}
      </p>
    </>
  );
}
