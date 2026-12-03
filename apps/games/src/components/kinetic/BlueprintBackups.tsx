import { useState } from 'preact/hooks';
import type { SavedBackup } from '../../kinetic/blueprint-backup-storage.ts';

type Props = {
  canSave: boolean;
  backups: SavedBackup[];
  onSave: (name: string) => Promise<void>;
  onImport: (file: File) => Promise<void>;
  onExport: (entry: SavedBackup) => void;
  onRemove: (id: string) => Promise<void>;
  onRefresh: () => Promise<void>;
};

export function BlueprintBackups({ canSave, backups, onSave, onImport, onExport, onRemove, onRefresh }: Props) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  async function act(action: () => Promise<void>, success: string) {
    setBusy(true);
    setStatus('');
    try {
      await action();
      setStatus(success);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Backup operation failed.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <details>
      <summary>Blueprint backups</summary>
      <p>Local copies of committed designs. Import stores a separate backup, never changes the live room.</p>
      <label>
        Backup name
        <input maxLength={80} value={name} onInput={(e) => setName(e.currentTarget.value)} />
      </label>
      <button
        type="button"
        disabled={!canSave || !name.trim() || busy}
        onClick={() => void act(() => onSave(name), 'Blueprint saved on this device.')}
      >
        Save blueprint
      </button>
      <label>
        Import blueprint
        <input
          type="file"
          accept=".json,application/json"
          disabled={busy}
          onChange={(event) => {
            const input = event.currentTarget;
            const file = input.files?.[0];
            input.value = '';
            if (file) void act(() => onImport(file), 'Imported as a separate local backup.');
          }}
        />
      </label>
      <button type="button" disabled={busy} onClick={() => void act(onRefresh, 'Backups refreshed.')}>
        Refresh backups
      </button>
      <ul class="room-members">
        {backups.map((entry) => (
          <li key={entry.id}>
            <span>
              {entry.backup.name} · {entry.backup.design.parts.length} parts
            </span>
            <button type="button" onClick={() => onExport(entry)}>
              Export JSON
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (confirm('Remove this local backup?')) void act(() => onRemove(entry.id), 'Local backup removed.');
              }}
            >
              Remove backup
            </button>
          </li>
        ))}
      </ul>
      <output>{status}</output>
    </details>
  );
}
