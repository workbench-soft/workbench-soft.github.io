import type { EditorState } from './state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { inspector } from './inspector.ts';
import { cancelPointers } from './pointer-edit.ts';
import { type Incoming } from './protocol.ts';
import { enrollMember, MembershipError, sameMember } from './member-connect.ts';
import { reconnect, denyMembership, cancelReconnect } from './connection-retry.ts';
import { inviteFrom, roomEndpoint, roomLink } from './room-address.ts';
import { prepareOutbox, disconnectOutbox } from './outbox-ui.ts';
import { prepareRunOutbox, disconnectRunOutbox } from './run-outbox-ui.ts';
import { receiveRoomMessage } from './connection-message.ts';
import { disconnectReplay } from './replay-capture.ts';
import { watchSocket } from './socket-liveness.ts';
import { noteRoomFailure } from './room-offline-fallback.ts';

export async function connect(s: EditorState) {
  if (s.connecting || s.membershipDenied || s.socket) return;
  cancelReconnect(s);
  if (navigator.onLine === false) {
    if (noteRoomFailure(s, true)) return;
    reconnect(s, () => connect(s));
    return;
  }
  s.connecting = true;
  try {
    const member = await enrollMember(s.room, new URL(location.href));
    if (s.member && !sameMember(s.member, member)) {
      denyMembership(s, 'Room identity changed. Reload to recover your session.');
      return;
    }
    s.member = member;
    const url = new URL(location.href);
    if (member && inviteFrom(url, s.room)) history.replaceState(null, '', roomLink(url, s.room));
    await Promise.all([prepareOutbox(s), prepareRunOutbox(s)]);
    openSocket(s);
  } catch (error) {
    if (error instanceof MembershipError && !error.retryable) denyMembership(s, error.message);
    else if (!noteRoomFailure(s)) reconnect(s, () => connect(s));
  } finally {
    s.connecting = false;
  }
}
function openSocket(s: EditorState) {
  const host =
    location.protocol === 'capacitor:' || location.protocol === 'ionic:' ? 'games.workbench-soft.com' : location.host;
  const endpoint = (location.protocol === 'http:' ? 'ws:' : 'wss:') + '//' + host + roomEndpoint(s.room);
  const socket = new WebSocket(endpoint + '?frameAck=1');
  s.socket = socket;
  const liveness = watchSocket(socket);
  socket.addEventListener('open', () => {
    updateFeedback('status', 'Synchronizing…');
    inspector(s);
  });
  socket.addEventListener('close', () => {
    if (s.socket !== socket) return;
    disconnectReplay(s);
    disconnectOutbox(s);
    disconnectRunOutbox(s);
    s.socket = undefined;
    s.connected = false;
    s.sound.sync(false, false);
    s.running = false;
    s.signals.clear();
    s.firstLink = '';
    cancelPointers(s, 'Move cancelled after losing the connection. Reconnect before editing.');
    s.cursors.clear();
    clearTimeout(s.cursorExpiry);
    inspector(s);
    if (!s.membershipDenied && !noteRoomFailure(s)) reconnect(s, () => connect(s));
  });
  socket.addEventListener('error', () => socket.close());
  let welcomed = false;
  let frameAck = false;
  let frameCount = 0;
  socket.addEventListener('message', (event) => {
    if (s.socket !== socket || s.membershipDenied) return;
    let msg: Incoming;
    try {
      msg = JSON.parse(String(event.data)) as Incoming;
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'welcome') {
      if (!sameMember(s.member, msg.member)) {
        denyMembership(s, 'Room identity could not be verified. Reload to try again.');
        socket.close(1000);
        return;
      }
      s.own = msg.id;
      welcomed = true;
      frameAck = msg.frameAck === true;
      liveness.welcome(msg.heartbeat);
    }
    if (!welcomed) return;
    if (msg.t === 'pong') return liveness.pong(msg.v);
    receiveRoomMessage(s, msg, socket);
    if (msg.t === 'state' && s.connected) liveness.synchronized();
    if (frameAck && msg.t === 'frame' && ++frameCount % 4 === 0 && socket.readyState === WebSocket.OPEN)
      socket.send(JSON.stringify({ t: 'frame-ack', count: frameCount }));
  });
}
