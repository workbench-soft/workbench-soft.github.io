import { SharedRoomFailure } from './room-api';

const publicPage = 'https://workbench-soft.com/paint/';
export function parseRoomInvitation(value: string) {
  if (typeof value !== 'string' || value.length > 512) throw new SharedRoomFailure('invitation');
  let url: URL;
  try {
    url = new URL(value.trim(), publicPage);
  } catch {
    throw new SharedRoomFailure('invitation');
  }
  const params = new URLSearchParams(url.hash.slice(1));
  const room = params.get('room');
  const invite = params.get('invite');
  if (
    url.origin + url.pathname !== publicPage ||
    url.search ||
    url.username ||
    url.password ||
    [...params.keys()].sort().join(',') !== 'invite,room' ||
    !room ||
    !/^[a-f0-9]{32}$/.test(room) ||
    !invite ||
    !/^[a-f0-9]{64}$/.test(invite)
  )
    throw new SharedRoomFailure('invitation');
  return { room, invite };
}
export function roomInvitationUrl(room: string, invite: string) {
  const url = publicPage + '#room=' + room + '&invite=' + invite;
  parseRoomInvitation(url);
  return url;
}
export function captureRoomInvitation(
  location: Pick<Location, 'hash' | 'pathname' | 'search'>,
  history: Pick<History, 'replaceState' | 'state'>,
) {
  const fragment = new URLSearchParams(location.hash.slice(1));
  const query = new URLSearchParams(location.search);
  if (![fragment, query].some((params) => params.has('room') || params.has('invite'))) return null;
  const value = publicPage + location.search + location.hash;
  history.replaceState(history.state, '', location.pathname);
  parseRoomInvitation(value);
  return value;
}
