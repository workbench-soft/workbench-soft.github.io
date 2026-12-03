import { useState } from 'preact/hooks';
import type { RejectedEdit } from '../../kinetic/rejected-edit.ts';

export function RejectedEdits({ onLoad }: { onLoad: () => Promise<RejectedEdit[]> }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [json, setJson] = useState('');

  async function load() {
    setBusy(true);
    setJson('');
    setMessage('');
    try {
      const records = await onLoad();
      setMessage(records.length ? records.length + ' rejected edits retained locally.' : 'No rejected edits saved.');
      if (records.length) setJson(JSON.stringify(records, null, 2));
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
      {json && (
        <label>
          Original edit data (select and copy to keep a backup)
          <textarea readOnly rows={6} value={json} onFocus={(event) => event.currentTarget.select()} />
        </label>
      )}
    </details>
  );
}
