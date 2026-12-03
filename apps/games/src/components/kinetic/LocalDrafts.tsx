import { LocalDraftList } from './LocalDraftList.tsx';
import { useState } from 'preact/hooks';
import type { LocalDraft } from '../../kinetic/local-draft-record.ts';
import type { SavedBackup } from '../../kinetic/blueprint-backup-storage.ts';

type Props = {
  room: string;
  drafts: LocalDraft[];
  backups: SavedBackup[];
  canCopy: boolean;
  online: boolean;
  status: string;
  onCreate: (source?: SavedBackup | 'current') => Promise<void>;
  onOpen: (id: string) => void;
  onRemove: (draft: LocalDraft) => Promise<void>;
  onExport: (draft: LocalDraft) => void;
  onPublish: (draft: LocalDraft) => Promise<void>;
  onRefresh: () => Promise<void>;
};

export function LocalDrafts(p: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [source, setSource] = useState('');
  async function act(action: () => Promise<void>) {
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Local draft operation failed.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <details>
      <summary>Local drafts</summary>
      <p>Independent designs saved on this device. No edits are sent to online workshops.</p>
      <button type="button" disabled={busy} onClick={() => void act(() => p.onCreate())}>
        New local sandbox
      </button>
      <button type="button" disabled={busy || !p.canCopy} onClick={() => void act(() => p.onCreate('current'))}>
        Copy current design locally
      </button>
      <label>
        Backup to edit
        <select value={source} onChange={(e) => setSource(e.currentTarget.value)}>
          <option value="">Choose a backup</option>
          {p.backups.map((b) => (
            <option key={b.id} value={b.id}>
              {b.backup.name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        disabled={busy || !p.backups.some((b) => b.id === source)}
        onClick={() => void act(() => p.onCreate(p.backups.find((b) => b.id === source)!))}
      >
        Edit backup locally
      </button>
      <button type="button" disabled={busy} onClick={() => void act(p.onRefresh)}>
        Refresh local drafts
      </button>
      <LocalDraftList {...p} busy={busy} act={act} />
      <output>{p.status}</output>
      <output>{message}</output>
    </details>
  );
}
