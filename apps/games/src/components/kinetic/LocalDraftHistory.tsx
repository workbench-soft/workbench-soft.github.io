import { useState } from 'preact/hooks';
import type { LocalDraft } from '../../kinetic/local-draft-record.ts';

type Props = {
  id: string;
  revision?: number;
  busy: boolean;
  onLoad: (id: string) => Promise<LocalDraft[]>;
  onRestore: (revision: number) => Promise<void>;
  act: (action: () => Promise<void>) => Promise<void>;
};
export function LocalDraftHistory(p: Props) {
  const [snapshots, setSnapshots] = useState<LocalDraft[]>([]);
  const [selected, setSelected] = useState('');
  const [loaded, setLoaded] = useState(false);
  return (
    <div>
      <button
        type="button"
        disabled={p.busy}
        onClick={() =>
          void p.act(async () => {
            setSnapshots(await p.onLoad(p.id));
            setLoaded(true);
            setSelected('');
          })
        }
      >
        Show saved revisions
      </button>
      {loaded && !snapshots.length && <p>No earlier saved revisions are available.</p>}
      {!!snapshots.length && (
        <>
          <label>
            Saved revision
            <select
              aria-label="Saved revision"
              value={selected}
              disabled={p.busy}
              onChange={(event) => setSelected(event.currentTarget.value)}
            >
              <option value="">Choose a saved revision</option>
              {snapshots.map((draft) => (
                <option key={draft.revision} value={draft.revision}>
                  Revision {draft.revision} · {draft.backup.name} · {draft.backup.design.parts.length} parts
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={p.busy || selected === '' || Number(selected) === p.revision}
            onClick={() => {
              if (confirm('Restore this saved revision? The current design will remain in revision history.'))
                void p.act(async () => {
                  await p.onRestore(Number(selected));
                  setSnapshots([]);
                  setSelected('');
                  setLoaded(false);
                });
            }}
          >
            Restore saved revision
          </button>
        </>
      )}
    </div>
  );
}
