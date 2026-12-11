import { useState } from 'preact/hooks';
import { useProgressBackups, type ProgressBackupActions } from '../../kinetic/progress-backup-actions.ts';
import { ProgressBackupPreview } from './ProgressBackupPreview.tsx';
import { ProgressClear } from './ProgressClear.tsx';
import { progressPanelCopy } from './progress-panel-copy.ts';

export function ProgressBackups(props: ProgressBackupActions) {
  const { preview, setPreview, busy, status, act } = useProgressBackups(props);
  const [remove, setRemove] = useState(false);
  const t = progressPanelCopy();
  return (
    <details lang={t.lang}>
      <summary>{t.title}</summary>
      <p>{t.intro}</p>
      <button type="button" disabled={busy} onClick={() => void act(props.onExport, t.exported)}>
        {t.export}
      </button>
      <label>
        {t.import}
        <input
          type="file"
          accept=".json,application/json"
          disabled={busy || !!preview}
          onChange={(event) => {
            const input = event.currentTarget;
            const file = input.files?.[0];
            input.value = '';
            if (file) void act(async () => setPreview(await props.onPreview(file)), t.review);
          }}
        />
      </label>
      <button
        type="button"
        disabled={busy}
        onClick={() => void act(async () => setPreview(await props.onRecover()), t.recoveryChecked)}
      >
        {t.recover}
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
            }, t.merged)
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
          }, t.cleared)
        }
      />
      <output aria-live="polite">{status}</output>
    </details>
  );
}
