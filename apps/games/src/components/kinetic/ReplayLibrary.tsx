import type { SavedReplay } from '../../kinetic/replay-storage.ts';
import { downloadReplay } from '../../kinetic/replay-file.ts';
import { replayStorageCopy } from '../../kinetic/replay-storage-copy.ts';

type Props = {
  entries: SavedReplay[];
  locale?: string;
  busy: boolean;
  message: string;
  onOpen: (entry: SavedReplay) => void;
  onRemove: (id: string) => Promise<void>;
  onRefresh: () => Promise<void>;
};
export function ReplayLibrary(p: Props) {
  const copy = replayStorageCopy(p.locale);
  const message = copy.message(p.message);
  return (
    <details lang={copy.lang} class="replay-library" open>
      <summary>
        {copy.summary} · {p.entries.length}/5
      </summary>
      <p>{copy.limit}</p>
      <button type="button" disabled={p.busy} onClick={() => void p.onRefresh()}>
        {copy.refresh}
      </button>
      {!p.entries.length && !p.busy && <p id="replay-empty">{copy.empty}</p>}
      <ul>
        {p.entries.map((entry) => (
          <li key={entry.id}>
            <strong>{entry.name}</strong>
            <time dateTime={new Date(entry.savedAt).toISOString()}>
              {new Date(entry.savedAt).toLocaleString(copy.lang)}
            </time>
            <div class="replay-buttons">
              <button type="button" onClick={() => p.onOpen(entry)} aria-label={copy.preview + ' ' + entry.name}>
                {copy.preview}
              </button>
              <button
                type="button"
                onClick={() => downloadReplay(entry.raw, entry.name)}
                aria-label={copy.export + ' ' + entry.name}
              >
                {copy.export}
              </button>
              <button
                type="button"
                disabled={p.busy}
                aria-label={copy.remove + ' ' + entry.name}
                onClick={() => {
                  if (confirm(copy.confirm(entry.name))) void p.onRemove(entry.id);
                }}
              >
                {copy.remove}
              </button>
            </div>
          </li>
        ))}
      </ul>
      <output id="replay-storage-status" lang={message.lang}>
        {message.text}
      </output>
    </details>
  );
}
