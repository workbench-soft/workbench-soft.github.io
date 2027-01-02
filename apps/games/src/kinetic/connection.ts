import { beginHandoff } from './room-handoff.ts';
import { androidRooms, androidRoomSocket } from './android-membership.ts';
import type { EditorState } from './state.ts';
import { chooseCompatRapier } from '../shared/spatial/rapier-compat.ts';
import { updateFeedback } from './feedback-ui.ts';
import { inspector } from './inspector.ts';
import { cancelPointers } from './pointer-edit.ts';
import { enrollMember, MembershipError, sameMember, sameParticipant } from './member-connect.ts';
import { reconnectOrLeave, denyMembership, cancelReconnect } from './connection-retry.ts';
import { inviteFrom, roomEndpoint, roomLink } from './room-address.ts';
import { prepareOutbox, disconnectOutbox } from './outbox-ui.ts';
import { prepareRunOutbox, disconnectRunOutbox } from './run-outbox-ui.ts';
import { socketMessages } from './socket-messages.ts';
import { disconnectReplay } from './replay-capture.ts';
import { watchSocket } from './socket-liveness.ts';
import { SPACE_PROTOCOL } from '../shared/machine-space.ts';
import { spaceUpgradeClosed } from './space-upgrade.ts';
import { connectionCopy } from './connection-copy.ts';

// Browsers compute spatial runs with the base64 Rapier build, fetched as a lazy chunk on first use.
chooseCompatRapier();

export async function connect(s: EditorState) {
  if (s.connecting || s.membershipDenied || s.socket) return;
  cancelReconnect(s);
  if (navigator.onLine === false) {
    reconnectOrLeave(s, () => connect(s), true);
    return;
  }
  s.connecting = true;
  try {
    const member = await enrollMember(s.room, new URL(location.href));
    if (s.member && !sameParticipant(s.member, member)) {
      denyMembership(s, connectionCopy().identityChanged);
      return;
    }
    s.member = member;
    const url = new URL(location.href);
    if (member && inviteFrom(url, s.room)) history.replaceState(null, '', roomLink(url, s.room));
    await Promise.all([prepareOutbox(s), prepareRunOutbox(s)]);
    openSocket(s);
  } catch (error) {
    if (error instanceof MembershipError && !error.retryable) {
      denyMembership(s, error.message);
      if (error.denied && !s.member && !s.revision && !androidRooms()) {
        await import('./campaign-recovery.ts')
          .then(({ offerLocalCampaign }) => offerLocalCampaign(s.room, new URL(location.href)))
          .catch(() => updateFeedback('notice', error.message));
      }
    } else reconnectOrLeave(s, () => connect(s), undefined, error instanceof MembershipError && error.busy);
  } finally {
    s.connecting = false;
  }
}
function openSocket(s: EditorState) {
  const host =
    location.protocol === 'capacitor:' || location.protocol === 'ionic:' ? 'games.workbench-soft.com' : location.host;
  const endpoint = (location.protocol === 'http:' ? 'ws:' : 'wss:') + '//' + host + roomEndpoint(s.room);
  const query = '?frameAck=1&space=' + SPACE_PROTOCOL;
  const socket = androidRooms() ? androidRoomSocket(s.room, query) : new WebSocket(endpoint + query);
  s.socket = socket;
  const liveness = watchSocket(socket);
  socket.addEventListener('open', () => {
    updateFeedback('status', connectionCopy().synchronizing);
    inspector(s);
  });
  socket.addEventListener('close', (event) => {
    if (s.socket !== socket) return;
    if (event.code === 1012) beginHandoff(s);
    disconnectReplay(s);
    disconnectOutbox(s);
    disconnectRunOutbox(s);
    s.socket = undefined;
    s.connected = false;
    s.sound.sync(false, false);
    s.running = false;
    s.signals.clear();
    s.firstLink = '';
    cancelPointers(s, connectionCopy().moveLost);
    s.cursors.clear();
    clearTimeout(s.cursorExpiry);
    inspector(s);
    spaceUpgradeClosed(s, event.code);
    if (!s.membershipDenied) reconnectOrLeave(s, () => connect(s));
  });
  socket.addEventListener('error', () => socket.close());
  socket.addEventListener(
    'message',
    socketMessages(s, socket, liveness, (msg) => {
      if (sameMember(s.member, msg.member)) return true;
      denyMembership(s, connectionCopy().identityUnverified);
      socket.close(1000);
      return false;
    }),
  );
}
