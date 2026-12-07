import type { SavedReplay } from '../../kinetic/replay-storage.ts';
import { downloadReplay } from '../../kinetic/replay-file.ts';

type Props = {
  entries: SavedReplay[];
  busy: boolean;
  message: string;
  onOpen: (entry: SavedReplay) => void;
  onRemove: (id: string) => Promise<void>;
  onRefresh: () => Promise<void>;
};
export function ReplayLibrary(p: Props) {
  return (
    <details lang="en" class="replay-library" open>
      <summary>Saved replays · {p.entries.length}/5</summary>
      <p>Up to five replays and 1 MiB on this device. Export a file to keep a separate copy.</p>
      <button type="button" disabled={p.busy} onClick={() => void p.onRefresh()}>
        Refresh saved replays
      </button>
      {!p.entries.length && !p.busy && (
        <p id="replay-empty">No saved replays yet. Preview a run, then choose Save replay.</p>
      )}
      <ul>
        {p.entries.map((entry) => (
          <li key={entry.id}>
            <strong>{entry.name}</strong>
            <time dateTime={new Date(entry.savedAt).toISOString()}>{new Date(entry.savedAt).toLocaleString()}</time>
            <div class="replay-buttons">
              <button type="button" onClick={() => p.onOpen(entry)} aria-label={'Preview ' + entry.name}>
                Preview
              </button>
              <button
                type="button"
                onClick={() => downloadReplay(entry.raw, entry.name)}
                aria-label={'Export ' + entry.name}
              >
                Export
              </button>
              <button
                type="button"
                disabled={p.busy}
                aria-label={'Remove ' + entry.name}
                onClick={() => {
                  if (confirm('Remove the saved replay “' + entry.name + '” from this device?'))
                    void p.onRemove(entry.id);
                }}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      <output id="replay-storage-status">{p.message}</output>
    </details>
  );
}
