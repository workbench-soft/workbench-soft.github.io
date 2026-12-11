import { useState } from 'preact/hooks';
import type { Autosave } from '../../kinetic/autosave-record.ts';
import { autosaveRecoveryCopy } from './autosave-recovery-copy.ts';
import { countText } from './count-text.ts';
import { fill } from '../../kinetic/i18n/define.ts';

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
  const t = autosaveRecoveryCopy();
  async function act(action: () => Promise<void>, message: string) {
    setBusy(true);
    setNotice('');
    try {
      await action();
      setNotice(message);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : t.failed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details>
      <summary>{t.summary}</summary>
      <p>{t.intro}</p>
      <output>{status}</output>
      {entry && (
        <div>
          <p>
            {fill(t.revision, { rev: entry.rev })} · {countText(t.lang, entry.backup.design.parts.length, t.parts)} ·{' '}
            {new Date(entry.backup.savedAt).toLocaleString(t.lang)}
          </p>
          <button type="button" onClick={() => onExport(entry)}>
            {t.export}
          </button>
          <button type="button" disabled={busy} onClick={() => void act(() => onKeep(entry), t.kept)}>
            {t.keep}
          </button>
          <button
            type="button"
            disabled={busy || !online}
            onClick={() => {
              if (confirm(t.confirmFork)) {
                void act(() => onFork(entry), t.created);
              }
            }}
          >
            {t.fork}
          </button>
        </div>
      )}
      <output>{notice}</output>
    </details>
  );
}
