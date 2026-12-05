import { useState } from 'preact/hooks';
import type { BlueprintBackup } from '../../shared/machine-blueprint-backup.ts';
import { BlueprintPreview } from './BlueprintPreview.tsx';

type Props = {
  disabled: boolean;
  onRead: (file: File) => Promise<BlueprintBackup>;
  onImport: (backup: BlueprintBackup) => Promise<void>;
};
export function BlueprintImport({ disabled, onRead, onImport }: Props) {
  const [backup, setBackup] = useState<BlueprintBackup>();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  async function read(file: File) {
    setBusy(true);
    setBackup(undefined);
    setStatus('Validating blueprint…');
    try {
      setBackup(await onRead(file));
      setStatus('Validated. Review the blueprint before importing.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not read the blueprint.');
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
      setStatus('Imported as a separate local backup.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'The blueprint could not be saved.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-label="Import blueprint preview">
      <label>
        Import blueprint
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
            {backup.name} · {backup.design.parts.length} parts · {backup.design.links.length} connections
          </p>
          <p>
            {backup.mission
              ? 'Mission version recorded'
              : backup.level === -1
                ? 'Sandbox project'
                : 'Legacy backup: mission version not recorded'}
          </p>
          <button type="button" disabled={disabled || busy} onClick={() => void importBackup()}>
            Import as separate backup
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setBackup(undefined);
              setStatus('Import cancelled.');
            }}
          >
            Cancel import
          </button>
        </>
      )}
      <output aria-live="polite">{status}</output>
    </section>
  );
}
