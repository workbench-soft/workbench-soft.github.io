import { emptyClaim, type PresenceBroadcast } from '../shared/machine-presence.ts';

export type RemotePresence = PresenceBroadcast & { until: number };
// Keyed by EditorState so the editor state class does not grow; entries expire locally.
const rooms = new WeakMap<object, Map<string, RemotePresence>>();

function room(key: object) {
  let entries = rooms.get(key);
  if (!entries) rooms.set(key, (entries = new Map()));
  return entries;
}

// The local clock decides expiry, so a skewed server clock cannot keep a lease alive.
export function acceptRemotePresence(key: object, msg: PresenceBroadcast, own: string, now = Date.now()) {
  if (msg.id === own) return false;
  if (emptyClaim(msg)) return room(key).delete(msg.id);
  room(key).set(msg.id, { ...msg, until: now + msg.ttl });
  return true;
}

export const removeRemotePresence = (key: object, id: string) => room(key).delete(id);
export const clearRemotePresence = (key: object) => room(key).clear();

export function activeRemotePresence(key: object, now = Date.now()): RemotePresence[] {
  const entries = room(key);
  for (const [id, entry] of entries) if (entry.until <= now) entries.delete(id);
  return [...entries.values()];
}

export function expireRemotePresence(key: object, now = Date.now()) {
  const before = room(key).size;
  return activeRemotePresence(key, now).length !== before;
}

// A drag claim outranks a selection, so the notice names who moves the part right now.
export function partHolder(key: object, ids: string[], now = Date.now()): RemotePresence | undefined {
  const active = activeRemotePresence(key, now);
  return (
    active.find((entry) => entry.dragging && ids.includes(entry.dragging)) ??
    active.find((entry) => entry.selected.some((id) => ids.includes(id)))
  );
}
