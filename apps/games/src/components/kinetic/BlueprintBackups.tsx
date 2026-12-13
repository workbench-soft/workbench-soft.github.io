import { useState } from 'preact/hooks';
import type { SavedBackup } from '../../kinetic/blueprint-backup-storage.ts';
import type { BlueprintBackup } from '../../shared/machine-blueprint-backup.ts';
import { BlueprintImport } from './BlueprintImport.tsx';
import { blueprintBackupsCopy } from './blueprint-backups-copy.ts';
import { countText } from './count-text.ts';
type Props = {
  canSave: boolean;
  canFork: boolean;
  backups: SavedBackup[];
  onSave: (name: string) => Promise<void>;
  onRead: (file: File) => Promise<BlueprintBackup>;
  onImport: (backup: BlueprintBackup) => Promise<void>;
  onExport: (entry: SavedBackup) => void;
  onFork: (entry: SavedBackup) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  onRefresh: () => Promise<void>;
};
export function BlueprintBackups(props: Props) {
  const { canSave, canFork, backups, onSave, onImport, onExport, onFork, onRemove, onRefresh } = props;
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const t = blueprintBackupsCopy();
  async function act(action: () => Promise<void>, success: string) {
    setBusy(true);
    setStatus('');
    try {
      await action();
      setStatus(success);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : t.failed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details>
      <summary>{t.summary}</summary>
      <p>{t.intro}</p>
      <label>
        {t.name}
        <input maxLength={80} value={name} onInput={(e) => setName(e.currentTarget.value)} />
      </label>
      <button
        type="button"
        disabled={!canSave || !name.trim() || busy}
        onClick={() => void act(() => onSave(name), t.saved)}
      >
        {t.save}
      </button>
      <BlueprintImport disabled={busy} onRead={props.onRead} onImport={onImport} />
      <button type="button" disabled={busy} onClick={() => void act(onRefresh, t.refreshed)}>
        {t.refresh}
      </button>
      <ul class="room-members">
        {backups.map((entry) => (
          <li key={entry.id}>
            <span>
              {entry.backup.name} · {countText(t.lang, entry.backup.design.parts.length, t.parts)}
            </span>
            <button
              type="button"
              disabled={!canFork || busy}
              onClick={() => {
                if (confirm(t.confirmFork)) {
                  void act(() => onFork(entry), t.forked);
                }
              }}
            >
              {t.fork}
            </button>
            <button type="button" onClick={() => onExport(entry)}>
              {t.export}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (confirm(t.confirmRemove)) void act(() => onRemove(entry.id), t.removed);
              }}
            >
              {t.remove}
            </button>
          </li>
        ))}
      </ul>
      <output>{status}</output>
    </details>
  );
}
