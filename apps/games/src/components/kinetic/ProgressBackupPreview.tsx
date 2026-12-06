import type { ProgressBackup } from '../../kinetic/progress-backup-record.ts';

type Props = { backup: ProgressBackup; busy: boolean; onConfirm: () => void; onCancel: () => void };

export function ProgressBackupPreview({ backup, busy, onConfirm, onCancel }: Props) {
  const historical = new Set(backup.notebook.map((entry) => entry.key));
  return (
    <section aria-label="Progress import preview">
      <p>
        Merge {backup.completed.length} completed missions and {historical.size} versioned result records. Existing
        progress stays. Better part counts are kept only for matching mission versions.
      </p>
      <p>Imported progress is personal history. Importing does not grant verified room credit.</p>
      <button type="button" disabled={busy} onClick={onConfirm}>
        Confirm progress import
      </button>
      <button type="button" disabled={busy} onClick={onCancel}>
        Cancel progress import
      </button>
    </section>
  );
}
