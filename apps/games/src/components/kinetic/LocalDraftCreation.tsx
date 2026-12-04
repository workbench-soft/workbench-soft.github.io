import { useState } from 'preact/hooks';
import type { SavedBackup } from '../../kinetic/blueprint-backup-storage.ts';
import { BlueprintPreview } from './BlueprintPreview.tsx';

type Props = {
  backups: SavedBackup[];
  disabled: boolean;
  canCopy: boolean;
  onCreate: (name: string, source?: SavedBackup | 'current') => Promise<void>;
  act: (action: () => Promise<void>) => Promise<void>;
};
export function LocalDraftCreation(p: Props) {
  const [source, setSource] = useState('');
  const [name, setName] = useState('My project');
  const selected = p.backups.find((backup) => backup.id === source);
  return (
    <>
      <label>
        Project name
        <input maxLength={80} value={name} onInput={(event) => setName(event.currentTarget.value)} />
      </label>
      <button type="button" disabled={p.disabled || !name.trim()} onClick={() => void p.act(() => p.onCreate(name))}>
        New local sandbox
      </button>
      <button
        type="button"
        disabled={p.disabled || !p.canCopy || !name.trim()}
        onClick={() => void p.act(() => p.onCreate(name, 'current'))}
      >
        Copy current design locally
      </button>
      <label>
        Backup to edit
        <select
          aria-label="Backup to edit"
          value={source}
          disabled={p.disabled}
          onChange={(event) => setSource(event.currentTarget.value)}
        >
          <option value="">Choose a backup</option>
          {p.backups.map((backup) => (
            <option key={backup.id} value={backup.id}>
              {backup.backup.name}
            </option>
          ))}
        </select>
      </label>
      {selected && <BlueprintPreview backup={selected.backup} />}
      <button
        type="button"
        disabled={p.disabled || !selected}
        onClick={() => void p.act(() => p.onCreate(name, selected))}
      >
        Edit backup locally
      </button>
    </>
  );
}
