import { isNative } from '../game/platform.ts';
import { BASE } from '../shared/paths.ts';
import { isCommandId } from '../shared/machine-edit-envelope.ts';

const key = 'kinetic-active-workshop-v1';
const editor = BASE + '/kinetic/';
const android = () =>
  isNative() && (globalThis as { Capacitor?: { getPlatform?: () => string } }).Capacitor?.getPlatform?.() === 'android';

export function rememberWorkshop(kind: 'draft' | 'room', id: string) {
  if (!android()) return;
  try {
    localStorage.setItem(key, kind + ':' + id);
  } catch {
    // Storage can be unavailable while the phone is locked.
  }
}

export function clearWorkshop(room?: string) {
  if (!android()) return;
  try {
    if (room !== undefined && localStorage.getItem(key) !== 'room:' + room) return;
    localStorage.removeItem(key);
  } catch {
    // A blocked preference store must not prevent navigation.
  }
}

/** Consume once so a deleted draft or revoked room cannot cause a launch loop. */
export function resumeWorkshop(validRoom: (id: string) => boolean): string | null {
  if (!android()) return null;
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return null;
    localStorage.removeItem(key);
    const [kind, id, ...extra] = saved.split(':');
    if (!id || extra.length) return null;
    if (kind === 'draft' && isCommandId(id)) return editor + '?draft=' + encodeURIComponent(id);
    if (kind === 'room' && validRoom(id)) return editor + '?room=' + id + '&resume=1';
  } catch {
    return null;
  }
  return null;
}
