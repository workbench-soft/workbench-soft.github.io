import { useState } from 'preact/hooks';
import type { RejectedEdit } from '../../kinetic/rejected-edit.ts';

type Props = { onLoad: () => Promise<RejectedEdit[]>; onRetry: (draft: RejectedEdit) => string };

export function RejectedEdits({ onLoad, onRetry }: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [records, setRecords] = useState<RejectedEdit[]>([]);
  const [selected, setSelected] = useState('');
  const json = records.length ? JSON.stringify(records, null, 2) : '';

  async function load() {
    setBusy(true);
    setRecords([]);
    setSelected('');
    setMessage('');
    try {
      const records = await onLoad();
      setMessage(records.length ? records.length + ' rejected edits retained locally.' : 'No rejected edits saved.');
      setRecords(records);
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
                  {entry.command.edit.t} · {entry.command.edit.part?.kind ?? 'connection or part'} · {receipt.reason} ·{' '}
                  {entry.command.commandId.slice(0, 8)}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={busy || !selected}
            onClick={() => {
              const draft = records.find((record) => record.entry.command.commandId === selected);
              if (draft) setMessage(onRetry(draft));
            }}
          >
            Review and retry edit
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
