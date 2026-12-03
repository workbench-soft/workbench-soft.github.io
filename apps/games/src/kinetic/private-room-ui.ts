import { h, render } from 'preact';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { RoomAccess } from '../components/kinetic/RoomAccess.tsx';
import { privateRoom, roomLink } from './room-address.ts';
import { supportsMembership } from './member-connect.ts';
import { createPrivateRoom } from './private-room-api.ts';

const rendered = new WeakMap<EditorState, string>();

export function updateRoomAccess(s: EditorState) {
  const secure = supportsMembership(new URL(location.href));
  const role = s.connected ? s.member?.role : undefined;
  const key = JSON.stringify([secure, role, s.room]);
  if (rendered.get(s) === key) return;
  render(
    h(RoomAccess, {
      room: s.room,
      secure,
      role,
      onCreate: async () => {
        const room = await createPrivateRoom();
        location.assign(roomLink(new URL(location.href), room));
      },
    }),
    el('room-access-panel'),
  );
  rendered.set(s, key);
  const share = el<HTMLButtonElement>('share');
  share.disabled = privateRoom(s.room) && role !== 'owner';
  share.textContent = privateRoom(s.room) ? 'Manage invitations' : 'Share room';
}
