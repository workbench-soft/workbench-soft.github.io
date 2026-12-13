import { useState } from 'preact/hooks';
import type { BlueprintBackup } from '../../shared/machine-blueprint-backup.ts';
import { BlueprintPreview } from './BlueprintPreview.tsx';
import { blueprintBackupsCopy } from './blueprint-backups-copy.ts';
import { countText } from './count-text.ts';

type Props = {
  disabled: boolean;
  onRead: (file: File) => Promise<BlueprintBackup>;
  onImport: (backup: BlueprintBackup) => Promise<void>;
};
export function BlueprintImport({ disabled, onRead, onImport }: Props) {
  const [backup, setBackup] = useState<BlueprintBackup>();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const t = blueprintBackupsCopy();
  async function read(file: File) {
    setBusy(true);
    setBackup(undefined);
    setStatus(t.validating);
    try {
      setBackup(await onRead(file));
      setStatus(t.validated);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : t.readFailed);
    } finally {
      setBusy(false);
    }
  }
  async function importBackup() {
    if (!backup) return;
    setBusy(true);
    try {
      await onImport(backup);
      setBackup(undefined);
      setStatus(t.imported);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : t.saveFailed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-label={t.section}>
      <label>
        {t.import}
        <input
          type="file"
          accept=".json,application/json"
          disabled={disabled || busy}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file) void read(file);
          }}
        />
      </label>
      {backup && (
        <>
          <BlueprintPreview backup={backup} />
          <p>
            {backup.name} · {countText(t.lang, backup.design.parts.length, t.parts)} ·{' '}
            {countText(t.lang, backup.design.links.length, t.links)}
          </p>
          <p>{backup.mission ? t.mission : backup.level === -1 ? t.sandbox : t.legacy}</p>
          <button type="button" disabled={disabled || busy} onClick={() => void importBackup()}>
            {t.importAs}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setBackup(undefined);
              setStatus(t.cancelled);
            }}
          >
            {t.cancel}
          </button>
        </>
      )}
      <output aria-live="polite">{status}</output>
    </section>
  );
}
