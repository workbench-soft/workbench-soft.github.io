import { SharedRoomFailure } from './room-api';
import { configuredRoomStage, publishedRoomEditorOrigin } from './room-staging-origin';

const invitationPage = () => (configuredRoomStage()?.editor ?? publishedRoomEditorOrigin) + '/paint/';
export function parseRoomInvitation(value: string) {
  if (typeof value !== 'string' || value.length > 512) throw new SharedRoomFailure('invitation');
  const page = invitationPage();
  let url: URL;
  try {
    url = new URL(value.trim(), page);
  } catch {
    throw new SharedRoomFailure('invitation');
  }
  const params = new URLSearchParams(url.hash.slice(1));
  const room = params.get('room');
  const invite = params.get('invite');
  const v3 = params.get('version') === '3';
  if (
    url.origin + url.pathname !== page ||
    url.search ||
    url.username ||
    url.password ||
    [...params.keys()].sort().join(',') !== (v3 ? 'invite,room,version' : 'invite,room') ||
    !room ||
    !/^[a-f0-9]{32}$/.test(room) ||
    !invite ||
    !/^[a-f0-9]{64}$/.test(invite)
  )
    throw new SharedRoomFailure('invitation');
  return { room, invite, ...(v3 ? { documentVersion: 3 as const } : {}) };
}
export function roomInvitationUrl(room: string, invite: string, documentVersion?: 3) {
  const url = invitationPage() + '#room=' + room + '&invite=' + invite + (documentVersion === 3 ? '&version=3' : '');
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
  const value = invitationPage() + location.search + location.hash;
  history.replaceState(history.state, '', location.pathname);
  parseRoomInvitation(value);
  return value;
}
