import type { EditorState } from './state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { inspector } from './inspector.ts';
import { finish } from './pointer-input.ts';
import { type Incoming } from './protocol.ts';
import { applyRoomEvent } from './connection-events.ts';
import { applyState } from './room-state.ts';
import { rememberRoom } from './room-resume.ts';
import { enrollMember, MembershipError, sameMember } from './member-connect.ts';
import { reconnect, denyMembership } from './connection-retry.ts';
import { inviteFrom, roomEndpoint, roomLink } from './room-address.ts';
import { acceptRoomSnapshot } from './room-revision-ui.ts';
import { prepareOutbox, syncOutbox, disconnectOutbox, receiveEditResult } from './outbox-ui.ts';

export async function connect(s: EditorState) {
  if (s.connecting || s.membershipDenied || s.socket) return;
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
    await prepareOutbox(s);
    openSocket(s);
  } catch (error) {
    if (error instanceof MembershipError && !error.retryable) denyMembership(s, error.message);
    else reconnect(s, () => connect(s));
  } finally {
    s.connecting = false;
  }
}

function openSocket(s: EditorState) {
  const host =
    location.protocol === 'capacitor:' || location.protocol === 'ionic:' ? 'games.workbench-soft.com' : location.host;
  const url = (location.protocol === 'http:' ? 'ws:' : 'wss:') + '//' + host + roomEndpoint(s.room);
  const socket = new WebSocket(url + '?frameAck=1');
  s.socket = socket;
  socket.addEventListener('open', () => {
    updateFeedback('status', 'Synchronizing…');
    inspector(s);
  });
  socket.addEventListener('close', () => {
    if (s.socket !== socket) return;
    disconnectOutbox(s);
    s.socket = undefined;
    s.connected = false;
    s.running = false;
    s.signals.clear();
    s.firstLink = '';
    s.activePointer = null;
    finish(s, false);
    s.cursors.clear();
    clearTimeout(s.cursorExpiry);
    inspector(s);
    if (!s.membershipDenied) reconnect(s, () => connect(s));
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
    }
    if (!welcomed) return;
    if (msg.t === 'state') {
      if (!acceptRoomSnapshot(s, msg)) return;
      if (s.connected && !s.won && msg.won) s.sound.victory();
      s.retry = 0;
      if (!s.connected) rememberRoom(s.room);
      applyState(s, msg);
      syncOutbox(s, socket);
    } else if (msg.t === 'edit-ack' || msg.t === 'edit-reject') receiveEditResult(s, msg);
    else applyRoomEvent(s, msg);
    s.invalidate();
    if (frameAck && msg.t === 'frame' && ++frameCount % 4 === 0 && socket.readyState === WebSocket.OPEN)
      socket.send(JSON.stringify({ t: 'frame-ack', count: frameCount }));
  });
}
