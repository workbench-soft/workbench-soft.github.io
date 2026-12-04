import { useState } from 'preact/hooks';
import { useProgressBackups, type ProgressBackupActions } from '../../kinetic/progress-backup-actions.ts';
import { ProgressBackupPreview } from './ProgressBackupPreview.tsx';
import { ProgressClear } from './ProgressClear.tsx';

export function ProgressBackups(props: ProgressBackupActions) {
  const { preview, setPreview, busy, status, act } = useProgressBackups(props);
  const [remove, setRemove] = useState(false);
  return (
    <details>
      <summary>Progress backups</summary>
      <p>Keep a portable copy of this device’s campaign history. Clearing browser data can remove local progress.</p>
      <button type="button" disabled={busy} onClick={() => void act(props.onExport, 'Progress file exported.')}>
        Export progress
      </button>
      <label>
        Import progress
        <input
          type="file"
          accept=".json,application/json"
          disabled={busy || !!preview}
          onChange={(event) => {
            const input = event.currentTarget;
            const file = input.files?.[0];
            input.value = '';
            if (file)
              void act(async () => setPreview(await props.onPreview(file)), 'Review the progress file before merging.');
          }}
        />
      </label>
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          void act(
            async () => setPreview(await props.onRecover()),
            'Recovery checked. Confirm any pending import to finish merging.',
          )
        }
      >
        Recover interrupted import
      </button>
      {preview && (
        <ProgressBackupPreview
          backup={preview}
          busy={busy}
          onCancel={() => setPreview(undefined)}
          onConfirm={() =>
            void act(async () => {
              await props.onImport(preview);
              setPreview(undefined);
            }, 'Progress merged on this device.')
          }
        />
      )}
      <ProgressClear
        busy={busy}
        confirming={remove}
        onRequest={() => setRemove(true)}
        onCancel={() => setRemove(false)}
        onConfirm={() =>
          void act(async () => {
            await props.onClear();
            setRemove(false);
            setPreview(undefined);
          }, 'Local progress cleared.')
        }
      />
      <output aria-live="polite">{status}</output>
    </details>
  );
}
