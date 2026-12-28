import { rememberWorkshop } from './phone-resume.ts';
import { isCommandId } from '../shared/machine-edit-envelope.ts';
import { roomLink } from './room-address.ts';

export function draftId(url: URL) {
  const id = url.searchParams.get('draft');
  return isCommandId(id) ? id : undefined;
}

export const localRoom = (room: string) => room.startsWith('local-');
const LAST_DRAFT = 'kinetic-last-local-project-v1';

export function lastDraft(): string | undefined {
  try {
    const id = localStorage.getItem(LAST_DRAFT);
    return isCommandId(id) ? id : undefined;
  } catch {
    return undefined;
  }
}

export function rememberDraft(id?: string) {
  try {
    if (isCommandId(id)) {
      localStorage.setItem(LAST_DRAFT, id);
      rememberWorkshop('draft', id);
    } else localStorage.removeItem(LAST_DRAFT);
  } catch {
    /* The explicit project address still works when preferences are blocked. */
  }
}

export function resumeLocalRoute(url: URL) {
  if (['draft', 'room', 'new'].some((key) => url.searchParams.has(key))) return url;
  const id = lastDraft();
  return id ? draftLink(url, id) : url;
}

export function draftLink(url: URL, id: string) {
  if (!isCommandId(id)) throw new Error('Invalid local draft');
  const next = new URL(url);
  next.searchParams.delete('room');
  next.searchParams.delete('new');
  next.searchParams.set('draft', id);
  next.hash = '';
  return next;
}

export function openDraft(id: string) {
  location.assign(draftLink(new URL(location.href), id));
}

export function openOnlineRoom(room: string) {
  location.assign(roomLink(new URL(location.href), room));
}
