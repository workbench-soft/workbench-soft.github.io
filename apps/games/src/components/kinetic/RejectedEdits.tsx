import { useState } from 'preact/hooks';
import type { RejectedEdit } from '../../kinetic/rejected-edit.ts';
import { outboxQueueCopy } from '../../kinetic/outbox-queue-copy.ts';
import { countText } from './count-text.ts';
import { sessionPanelCopy } from './session-panel-copy.ts';

type Props = { onLoad: () => Promise<RejectedEdit[]>; onRetry: (draft: RejectedEdit) => string };
const historyName = (type?: string) =>
  type === 'history-undo' ? sessionPanelCopy().undo : type === 'history-redo' ? sessionPanelCopy().redo : '';

export function RejectedEdits({ onLoad, onRetry }: Props) {
  const t = sessionPanelCopy();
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
      setMessage(loaded.length ? countText(t.lang, loaded.length, t.retained) : t.noneSaved);
      setRecords(loaded);
    } catch {
      setMessage(t.readFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <details lang={t.lang}>
      <summary>{t.rejectedTitle}</summary>
      <button type="button" disabled={busy} onClick={() => void load()}>
        {busy ? t.loading : t.load}
      </button>
      <output>{message}</output>
      {!!records.length && (
        <>
          <label>
            {t.chooseSaved}
            <select value={selected} onChange={(event) => setSelected(event.currentTarget.value)}>
              <option value="">{t.chooseEdit}</option>
              {records.map(({ entry, receipt }) => (
                <option key={entry.command.commandId} value={entry.command.commandId}>
                  {historyName(entry.command.edit.t) || entry.command.edit.t} ·{' '}
                  {historyName(entry.command.edit.t)
                    ? t.historyAction
                    : (entry.command.edit.part?.kind ?? t.connectionOrPart)}{' '}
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
            {selectedHistory ? t.reviewHistory : t.reviewRetry}
          </button>
        </>
      )}
      {json && (
        <label>
          {t.original}
          <textarea readOnly rows={6} value={json} onFocus={(event) => event.currentTarget.select()} />
        </label>
      )}
    </details>
  );
}
