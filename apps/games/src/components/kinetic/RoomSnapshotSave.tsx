import { useState } from 'preact/hooks';
import { SNAPSHOT_NAME_LIMIT } from '../../shared/machine-room-records.ts';
import type { RoomSnapshotsCopy } from '../../kinetic/room-snapshots-copy.ts';

type Props = { copy: RoomSnapshotsCopy; disabled: boolean; onSave: (name: string) => void };

/** Names the current shared design and saves it; the room trims and checks the name again. */
export function RoomSnapshotSave({ copy, disabled, onSave }: Props) {
  const [name, setName] = useState('');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim()) return;
        onSave(name);
        setName('');
      }}
    >
      <label>
        <span>{copy.name}</span>
        <input
          value={name}
          maxLength={SNAPSHOT_NAME_LIMIT}
          disabled={disabled}
          onInput={(event) => setName(event.currentTarget.value)}
        />
      </label>
      <button type="submit" disabled={disabled || !name.trim()}>
        {copy.save}
      </button>
    </form>
  );
}
