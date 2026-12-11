import { editNoticeCopy } from './edit-notice-copy.ts';
import { h, render } from 'preact';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { RoomAccess } from '../components/kinetic/RoomAccess.tsx';
import { RoomShare } from '../components/kinetic/RoomShare.tsx';
import { privateRoom, roomLink } from './room-address.ts';
import { supportsMembership } from './member-connect.ts';
import { createPrivateRoom } from './private-room-api.ts';
import { newRoomId } from './room-resume.ts';
import { updateFeedback } from './feedback-ui.ts';
import { openContainingDetails } from './inspector-reveal.ts';
import { revealPanel } from './panel-ui.ts';
import { localRoom } from './local-route.ts';
import { roomPolicy, sendPolicy } from './room-policy-state.ts';
import { consumeTogether } from './together-launch.ts';
import { updateModePanel } from './mode-ui.ts';

const rendered = new WeakMap<EditorState, string>();

async function share(s: EditorState) {
  if (localRoom(s.room)) return;
  if (privateRoom(s.room)) {
    if (!s.connected || s.member?.role !== 'owner') return;
    const details = document.querySelector<HTMLDetailsElement>('#private-invitations');
    if (details) {
      revealPanel('inspector');
      openContainingDetails(details);
      details.scrollIntoView({ block: 'nearest' });
      details.querySelector('summary')?.focus();
    }
    return;
  }
  const invite = roomLink(new URL('/games/kinetic/', 'https://games.workbench-soft.com'), s.room);
  try {
    await navigator.clipboard.writeText(invite.href);
    updateFeedback('notice', editNoticeCopy().inviteCopied);
  } catch {
    prompt(editNoticeCopy().copyInvite, invite.href);
  }
}

export function updateRoomAccess(s: EditorState) {
  const secure = supportsMembership(new URL(location.href));
  const role = s.connected ? s.member?.role : undefined;
  const isPrivate = privateRoom(s.room);
  const local = localRoom(s.room);
  const policy = roomPolicy(s);
  const key = JSON.stringify([secure, role, s.room, policy]);
  consumeTogether(s, share);
  updateModePanel(s);
  if (rendered.get(s) === key) return;
  render(
    h(RoomAccess, {
      room: s.room,
      secure,
      role,
      local,
      onCreate: async () => {
        const room = await createPrivateRoom();
        location.assign(roomLink(new URL(location.href), room));
      },
      onPublic: () => location.assign(roomLink(new URL(location.href), newRoomId())),
      policy,
      onPolicy: (patch) => sendPolicy(s, patch),
    }),
    el('room-access-panel'),
  );
  render(
    h(RoomShare, { isPrivate, enabled: !local && (!isPrivate || role === 'owner'), onShare: () => void share(s) }),
    el('share-panel'),
  );
  rendered.set(s, key);
}
