import { BASE, DEFAULT_SITE } from '../shared/paths.ts';
import { inviteFrom, roomLink } from '../kinetic/room-address.ts';
import { validRoom } from '../kinetic/room-resume.ts';

const path = BASE + '/kinetic/';

export function kineticPage(raw: string): string | null {
  if (!raw.startsWith(DEFAULT_SITE + path)) return null;
  const url = new URL(raw);
  if (url.pathname !== path || url.searchParams.getAll('room').length !== 1) return null;
  const room = url.searchParams.get('room');
  if (!validRoom(room) || url.searchParams.has('invite')) return null;

  const invite = inviteFrom(url, room);
  if (url.hash && (!invite || url.hash !== '#invite=' + invite)) return null;
  const current = new URLSearchParams(location.search);
  const here = location.pathname === path || location.pathname === path + 'index.html';
  if (here && current.get('room') === room && (!invite || location.hash === url.hash)) return null;

  const next = roomLink(new URL(path, DEFAULT_SITE), room, invite);
  return next.pathname + next.search + next.hash;
}
