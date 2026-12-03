import { isCommandId } from '../shared/machine-edit-envelope.ts';
import { roomLink } from './room-address.ts';

export function draftId(url: URL) {
  const id = url.searchParams.get('draft');
  return isCommandId(id) ? id : undefined;
}

export const localRoom = (room: string) => room.startsWith('local-');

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
