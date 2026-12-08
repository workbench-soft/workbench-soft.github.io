import { useEffect, useState } from 'preact/hooks';
import type { ReplayDocument } from '../../shared/machine-replay-document.ts';
import { namedReplay, downloadReplay } from '../../kinetic/replay-file.ts';

export function ReplaySave({
  document,
  busy,
  onSave,
}: {
  document: ReplayDocument;
  busy: boolean;
  onSave: (replay: ReplayDocument) => Promise<void>;
}) {
  const [name, setName] = useState(document.blueprint.name),
    [message, setMessage] = useState('');
  useEffect(() => {
    setName(document.blueprint.name);
    setMessage('');
  }, [document]);
  const named = () => namedReplay(document, name);
  return (
    <div lang="en" class="replay-save">
      <label htmlFor="replay-name">Replay name</label>
      <input
        id="replay-name"
        value={name}
        maxLength={80}
        required
        onInput={(e) => {
          setName(e.currentTarget.value);
          setMessage('');
        }}
      />
      <div class="replay-buttons">
        <button id="replay-save" type="button" disabled={busy || !name.trim()} onClick={() => void onSave(named())}>
          Save replay
        </button>
        <button
          id="replay-export"
          type="button"
          disabled={!name.trim()}
          onClick={() => {
            downloadReplay(JSON.stringify(named()), name);
            setMessage('Replay file exported.');
          }}
        >
          Export replay
        </button>
      </div>
      <output>{message}</output>
    </div>
  );
}
