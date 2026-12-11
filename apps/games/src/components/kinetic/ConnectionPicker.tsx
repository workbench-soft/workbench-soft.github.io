import type { LinkOption } from '../../kinetic/link-model.ts';
import { connectionControlsCopy } from './connection-controls-copy.ts';

type Props = {
  options: LinkOption[];
  selected: string;
  enabled: boolean;
  reason: string;
  onSelect: (id: string) => void;
  onRemove: () => void;
};

export function ConnectionPicker({ options, selected, enabled, reason, onSelect, onRemove }: Props) {
  const t = connectionControlsCopy();
  return (
    <>
      <label htmlFor="connection-picker">{t.picker}</label>
      <select
        id="connection-picker"
        value={selected}
        disabled={!enabled || !options.length}
        onChange={(e) => onSelect(e.currentTarget.value)}
      >
        <option value="">{t.choose}</option>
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
        {t.remove}
      </button>
      <p id="connection-remove-reason" hidden={!reason}>
        {reason}
      </p>
    </>
  );
}
