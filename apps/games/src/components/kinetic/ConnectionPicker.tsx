import type { LinkOption } from '../../kinetic/link-model.ts';

type Props = {
  options: LinkOption[];
  selected: string;
  enabled: boolean;
  onSelect: (id: string) => void;
  onRemove: () => void;
};

export function ConnectionPicker({ options, selected, enabled, onSelect, onRemove }: Props) {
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
      <button id="unlink-selected" disabled={!enabled || !selected} onClick={onRemove}>
        Remove selected connection
      </button>
    </>
  );
}
