import { useState } from 'preact/hooks';
import type { Autosave } from '../../kinetic/autosave-record.ts';

type Props = {
  entry?: Autosave;
  status: string;
  online: boolean;
  onExport: (entry: Autosave) => void;
  onKeep: (entry: Autosave) => Promise<void>;
  onFork: (entry: Autosave) => Promise<void>;
};

export function AutosaveRecovery({ entry, status, online, onExport, onKeep, onFork }: Props) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  async function act(action: () => Promise<void>, message: string) {
    setBusy(true);
    setNotice('');
    try {
      await action();
      setNotice(message);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Recovery failed.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <details>
      <summary>Automatic local recovery</summary>
      <p>Latest confirmed public workshop design on this device. Never overwrites the online room.</p>
      <output>{status}</output>
      {entry && (
        <div>
          <p>
            Revision {entry.rev} · {entry.backup.design.parts.length} parts ·{' '}
            {new Date(entry.backup.savedAt).toLocaleString()}
          </p>
          <button type="button" onClick={() => onExport(entry)}>
            Export autosave
          </button>
          <button type="button" disabled={busy} onClick={() => void act(() => onKeep(entry), 'Named backup saved.')}>
            Keep as named backup
          </button>
          <button
            type="button"
            disabled={busy || !online}
            onClick={() => {
              if (confirm('Recover this design in a new private workshop?')) {
                void act(() => onFork(entry), 'Workshop created.');
              }
            }}
          >
            Recover in new workshop
          </button>
        </div>
      )}
      <output>{notice}</output>
    </details>
  );
}
