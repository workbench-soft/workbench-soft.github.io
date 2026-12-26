import { isNative, SITE_URL } from '../game/platform.ts';
import { BASE } from '../shared/paths.ts';
import { roomLink } from './room-address.ts';

export function inviteLink(room: string, token: string): string {
  const editor = new URL(BASE + '/kinetic/', isNative() ? SITE_URL : location.origin);
  return roomLink(editor, room, token).href;
}
