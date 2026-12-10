import { useState } from 'preact/hooks';
import type { LocalDraft } from '../../kinetic/local-draft-record.ts';
import { countText } from './count-text.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { localDraftsCopy } from './local-drafts-copy.ts';

type Props = {
  id: string;
  revision?: number;
  busy: boolean;
  onLoad: (id: string) => Promise<LocalDraft[]>;
  onRestore: (revision: number) => Promise<void>;
  act: (action: () => Promise<void>) => Promise<void>;
};
export function LocalDraftHistory(p: Props) {
  const t = localDraftsCopy();
  const [snapshots, setSnapshots] = useState<LocalDraft[]>([]);
  const [selected, setSelected] = useState('');
  const [loaded, setLoaded] = useState(false);
  return (
    <div lang={t.lang}>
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
        {t.showRevisions}
      </button>
      {loaded && !snapshots.length && <p>{t.noRevisions}</p>}
      {!!snapshots.length && (
        <>
          <label>
            {t.savedRevision}
            <select
              aria-label={t.savedRevision}
              value={selected}
              disabled={p.busy}
              onChange={(event) => setSelected(event.currentTarget.value)}
            >
              <option value="">{t.chooseRevision}</option>
              {snapshots.map((draft) => (
                <option key={draft.revision} value={draft.revision}>
                  {fill(t.revisionOption, {
                    revision: draft.revision,
                    name: draft.backup.name,
                    parts: countText(t.lang, draft.backup.design.parts.length, t.parts),
                  })}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={p.busy || selected === '' || Number(selected) === p.revision}
            onClick={() => {
              if (confirm(t.restoreConfirm))
                void p.act(async () => {
                  await p.onRestore(Number(selected));
                  setSnapshots([]);
                  setSelected('');
                  setLoaded(false);
                });
            }}
          >
            {t.restore}
          </button>
        </>
      )}
    </div>
  );
}
