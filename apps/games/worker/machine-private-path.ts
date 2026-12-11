const PRIVATE_ROOT = '/games/ws/machine-private';
const ROOM = /^[a-f0-9]{24}$/;

export const PRIVATE_CREATE = PRIVATE_ROOT + '/create';

export function privatePath(room: string): string {
  if (!ROOM.test(room)) throw new Error('Invalid private room ID');
  return PRIVATE_ROOT + '/' + room;
}

export function privateRoomRoute(path: string) {
  const pattern =
    /^\/games\/ws\/machine-private\/([a-f0-9]{24})(\/membership|\/invite|\/roster|\/role|\/transfer|\/revoke|\/revoke-invitations|\/credits|\/profile-link|\/profile-unlink|\/invitations|\/cancel-invite|\/owner-recover)?$/;
  const match = pattern.exec(path);
  if (!match) return;
  return { room: match[1], action: match[2] ?? '' };
}

export function privateRoomName(room: string): string {
  if (!ROOM.test(room)) throw new Error('Invalid private room ID');
  return 'private-v1:' + room;
}

export function newPrivateRoomId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
