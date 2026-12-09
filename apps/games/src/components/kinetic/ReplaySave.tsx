import { useEffect, useState } from 'preact/hooks';
import type { ReplayDocument } from '../../shared/machine-replay-document.ts';
import { namedReplay, downloadReplay } from '../../kinetic/replay-file.ts';
import { replayStorageCopy } from '../../kinetic/replay-storage-copy.ts';

export function ReplaySave({
  document,
  busy,
  onSave,
  locale,
}: {
  document: ReplayDocument;
  busy: boolean;
  locale?: string;
  onSave: (replay: ReplayDocument) => Promise<void>;
}) {
  const copy = replayStorageCopy(locale);
  const [name, setName] = useState(document.blueprint.name),
    [exported, setExported] = useState(false);
  useEffect(() => {
    setName(document.blueprint.name);
    setExported(false);
  }, [document]);
  const named = () => namedReplay(document, name);
  return (
    <div lang={copy.lang} class="replay-save">
      <label htmlFor="replay-name">{copy.name}</label>
      <input
        id="replay-name"
        value={name}
        maxLength={80}
        required
        onInput={(e) => {
          setName(e.currentTarget.value);
          setExported(false);
        }}
      />
      <div class="replay-buttons">
        <button id="replay-save" type="button" disabled={busy || !name.trim()} onClick={() => void onSave(named())}>
          {copy.save}
        </button>
        <button
          id="replay-export"
          type="button"
          disabled={!name.trim()}
          onClick={() => {
            downloadReplay(JSON.stringify(named()), name);
            setExported(true);
          }}
        >
          {copy.exportReplay}
        </button>
      </div>
      <output>{exported ? copy.exported : ''}</output>
    </div>
  );
}
