import { useEffect, useRef, useState } from 'preact/hooks';
import { openReplays, type ReplayStorage, type SavedReplay } from './replay-storage.ts';
import type { ReplayDocument } from '../shared/machine-replay-document.ts';

export function useReplayLibrary() {
  const [entries, setEntries] = useState<SavedReplay[]>([]),
    [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('Loading saved replays…'),
    active = useRef(true);
  const inFlight = useRef(false);
  async function act(action?: (store: ReplayStorage) => Promise<unknown>, success = 'Saved replays refreshed.') {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try {
      const store = await openReplays();
      try {
        if (action) await action(store);
        const next = await store.list();
        if (active.current) {
          setEntries(next);
          setMessage(success);
        }
      } finally {
        store.close();
      }
    } catch (error) {
      if (active.current)
        setMessage(
          error instanceof Error
            ? error.message
            : 'Replay storage is unavailable. You can still preview and export a run.',
        );
    } finally {
      inFlight.current = false;
      if (active.current) setBusy(false);
    }
  }
  useEffect(() => {
    active.current = true;
    void act(undefined, 'Saved replays loaded.');
    return () => {
      active.current = false;
    };
  }, []);
  return {
    entries,
    busy,
    message,
    refresh: () => act(),
    save: (replay: ReplayDocument) => act((store) => store.add(replay), 'Replay saved on this device.'),
    remove: (id: string) => act((store) => store.remove(id), 'Saved replay removed.'),
  };
}
