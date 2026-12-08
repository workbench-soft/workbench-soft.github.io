import type { EditorState } from './state.ts';
import { inviteFrom, privateRoom } from './room-address.ts';
import { updateFeedback } from './feedback-ui.ts';
import { offlineWorkshopCopy } from './offline-workshop-copy.ts';
import { decodeBackup } from '../shared/machine-blueprint-backup.ts';

export const ROOM_FAILURES_BEFORE_LOCAL = 3;
const FROM_ROOM = 'kinetic-offline-from-room-v1';
const failures = new WeakMap<EditorState, number>();
const leaving = new WeakSet<EditorState>();

type Decision = { synced: boolean; owned: boolean; failures: number; offline: boolean };

// A room that never synchronized in this page load cannot hold edits from it, so a
// local workshop loses nothing. Private and invited rooms keep retrying for their owner.
export function shouldOpenLocalWorkshop(d: Decision) {
  return !d.synced && !d.owned && (d.offline || d.failures >= ROOM_FAILURES_BEFORE_LOCAL);
}

/** Returns true when the page is leaving the room for a local workshop, so retries stop. */
export function noteRoomFailure(s: EditorState, offline = navigator.onLine === false) {
  if (leaving.has(s)) return true;
  const count = (failures.get(s) ?? 0) + (offline ? 0 : 1);
  failures.set(s, count);
  const owned = privateRoom(s.room) || !!inviteFrom(new URL(location.href), s.room);
  if (!shouldOpenLocalWorkshop({ synced: !!s.revision, owned, failures: count, offline })) return false;
  leaving.add(s);
  void openOfflineWorkshop(s);
  return true;
}

async function openOfflineWorkshop(s: EditorState) {
  const copy = offlineWorkshopCopy();
  updateFeedback('status', copy.opening);
  try {
    const [{ openLocalDrafts }, { currentBackup }, { openDraft }] = await Promise.all([
      import('./local-draft-storage.ts'),
      import('./local-draft-actions.ts'),
      import('./local-route.ts'),
    ]);
    const db = await openLocalDrafts();
    let id: string;
    try {
      id = (
        await db.create(decodeBackup({ ...currentBackup(s, false), name: copy.name, design: { parts: [], links: [] } }))
      ).id;
    } finally {
      db.close();
    }
    rememberFallback(id);
    openDraft(id);
  } catch {
    updateFeedback('status', 'Offline');
    updateFeedback('notice', copy.failed);
  }
}

function rememberFallback(id: string) {
  try {
    sessionStorage.setItem(FROM_ROOM, id);
  } catch {
    /* The local project still opens; only the explanatory notice is lost. */
  }
}

/** Shows the offline notice once, in the local project the fallback opened. */
export function consumeFallbackNotice(id: string): string | undefined {
  try {
    if (sessionStorage.getItem(FROM_ROOM) !== id) return;
    sessionStorage.removeItem(FROM_ROOM);
    return offlineWorkshopCopy().opened;
  } catch {
    return undefined;
  }
}
