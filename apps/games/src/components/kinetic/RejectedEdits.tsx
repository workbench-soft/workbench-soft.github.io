import { useState } from 'preact/hooks';
import type { RejectedEdit } from '../../kinetic/rejected-edit.ts';
import { outboxQueueCopy } from '../../kinetic/outbox-queue-copy.ts';

type Props = { onLoad: () => Promise<RejectedEdit[]>; onRetry: (draft: RejectedEdit) => string };
const historyName = (type?: string) => (type === 'history-undo' ? 'Undo' : type === 'history-redo' ? 'Redo' : '');

export function RejectedEdits({ onLoad, onRetry }: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [records, setRecords] = useState<RejectedEdit[]>([]);
  const [selected, setSelected] = useState('');
  const json = records.length ? JSON.stringify(records, null, 2) : '';
  const chosen = records.find((record) => record.entry.command.commandId === selected);
  const selectedHistory = historyName(chosen?.entry.command.edit.t);
  const cause = chosen?.cause && outboxQueueCopy()[chosen.cause];

  async function load() {
    setBusy(true);
    setRecords([]);
    setSelected('');
    setMessage('');
    try {
      const loaded = await onLoad();
      setMessage(loaded.length ? loaded.length + ' rejected edits retained locally.' : 'No rejected edits saved.');
      setRecords(loaded);
    } catch {
      setMessage('Could not read saved edits. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <details>
      <summary>Saved rejected edits</summary>
      <button type="button" disabled={busy} onClick={() => void load()}>
        {busy ? 'Loading…' : 'Load saved edits'}
      </button>
      <output>{message}</output>
      {!!records.length && (
        <>
          <label>
            Choose saved edit
            <select value={selected} onChange={(event) => setSelected(event.currentTarget.value)}>
              <option value="">Choose an edit</option>
              {records.map(({ entry, receipt }) => (
                <option key={entry.command.commandId} value={entry.command.commandId}>
                  {historyName(entry.command.edit.t) || entry.command.edit.t} ·{' '}
                  {historyName(entry.command.edit.t)
                    ? 'saved history action'
                    : (entry.command.edit.part?.kind ?? 'connection or part')}{' '}
                  · {receipt.reason} · {entry.command.commandId.slice(0, 8)}
                </option>
              ))}
            </select>
          </label>
          {cause && <p>{cause}</p>}
          <button
            type="button"
            disabled={busy || !selected}
            onClick={() => {
              const draft = records.find((record) => record.entry.command.commandId === selected);
              if (draft) setMessage(onRetry(draft));
            }}
          >
            {selectedHistory ? 'Review history action' : 'Review and retry edit'}
          </button>
        </>
      )}
      {json && (
        <label>
          Original edit data (select and copy to keep a backup)
          <textarea readOnly rows={6} value={json} onFocus={(event) => event.currentTarget.select()} />
        </label>
      )}
    </details>
  );
}
