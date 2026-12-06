import { LocalDraftList, type DraftActions } from './LocalDraftList.tsx';
import { LocalDraftRecovery } from './LocalDraftRecovery.tsx';
import { useState } from 'preact/hooks';
import type { LocalDraft } from '../../kinetic/local-draft-record.ts';
import type { SavedBackup } from '../../kinetic/blueprint-backup-storage.ts';
import type { BlueprintBackup } from '../../shared/machine-blueprint-backup.ts';
import { LocalDraftCreation } from './LocalDraftCreation.tsx';

type Props = DraftActions & {
  room: string;
  drafts: LocalDraft[];
  backups: SavedBackup[];
  issues: { id: string; reason: string }[];
  recovery?: BlueprintBackup;
  saving: boolean;
  canCopy: boolean;
  online: boolean;
  status: string;
  onCreate: (name: string, source?: SavedBackup | 'current') => Promise<void>;
  onRefresh: () => Promise<void>;
  onSaveRecovery: () => Promise<void>;
  onExportRecovery: () => void;
  onDiscardRecovery: () => void;
  onRecoverCorrupt: (id: string, revision: number) => Promise<void>;
  onRemoveCorrupt: (id: string) => Promise<void>;
};

export function LocalDrafts(p: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [expanded, setExpanded] = useState(false);
  async function act(action: () => Promise<void>) {
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Local project operation failed.');
    } finally {
      setBusy(false);
    }
  }
  const disabled = busy || p.saving;
  return (
    <details open={expanded}>
      <summary
        onClick={(event) => {
          event.preventDefault();
          setExpanded(!expanded);
        }}
      >
        Local projects
      </summary>
      {expanded && (
        <>
          <p>
            Independent designs saved on this device. Export a copy before clearing browser data or changing devices.
          </p>
          <LocalDraftCreation {...p} disabled={disabled || !!p.recovery} act={act} />
          <button type="button" disabled={disabled} onClick={() => void act(p.onRefresh)}>
            Refresh local projects
          </button>
          <LocalDraftRecovery {...p} busy={disabled} act={act} />
          <LocalDraftList {...p} busy={disabled || !!p.recovery} act={act} />
          {!p.drafts.length && !p.issues.length && <p>No local projects yet.</p>}
          <output aria-live="polite">{p.status}</output>
          <output aria-live="polite">{message}</output>
        </>
      )}
    </details>
  );
}
