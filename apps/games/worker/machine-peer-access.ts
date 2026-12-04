import type { Participant } from './machine-member-capability.ts';
import type { Command } from '../src/shared/machine-commands.ts';
import { acknowledgeFrame, reserveFrame, type FrameWindow } from './machine-frame-window.ts';

export type Peer = {
  id: string;
  last: number;
  cursor: number;
  tokens?: number;
  member?: Participant;
  revoked?: boolean;
  frameWindow?: FrameWindow;
};

export function activePeer(ws: WebSocket): boolean {
  const peer = ws.deserializeAttachment() as Peer | null;
  return ws.readyState === 1 && !!peer && !peer.revoked;
}

export function revokePeer(ws: WebSocket) {
  const peer = ws.deserializeAttachment() as Peer | null;
  if (!peer || peer.revoked) return;
  ws.serializeAttachment({ ...peer, revoked: true });
  try {
    ws.close(1008, 'Room access revoked');
  } catch {
    // Attachment remains revoked even if the closing handshake fails.
  }
}

export function removeInactiveMembers(sockets: WebSocket[], members: Participant[]) {
  const allowed = new Set(members.map((member) => member.participantId));
  for (const ws of sockets) {
    const peer = ws.deserializeAttachment() as Peer | null;
    if (peer?.member && !allowed.has(peer.member.participantId)) revokePeer(ws);
  }
}

// Complete the reciprocal close on runtimes without automatic replies.
export function finishPeerClose(ws: WebSocket) {
  try {
    ws.close();
  } catch {
    // Already closed or failed sockets still need room cleanup.
  }
}

function allowPeerFrame(ws: WebSocket): boolean {
  const peer = ws.deserializeAttachment() as Peer;
  if (!peer.frameWindow) return true;
  if (!reserveFrame(peer.frameWindow)) {
    peer.revoked = true;
    ws.serializeAttachment(peer);
    console.warn('KINETIC_FRAME_BACKPRESSURE', { pendingFrames: peer.frameWindow.sent - peer.frameWindow.acknowledged });
    try {
      ws.close(1013, 'Frame acknowledgement stalled');
    } catch {
      // Revoked sockets are excluded from subsequent broadcasts.
    }
    return false;
  }
  ws.serializeAttachment(peer);
  return true;
}

export function acceptCursor(peer: Peer, msg: Command, now: number): boolean {
  if (
    now - peer.cursor < 80 ||
    !Number.isFinite(msg.x) ||
    !Number.isFinite(msg.y) ||
    Math.abs(msg.x ?? 0) > 16384 ||
    Math.abs(msg.y ?? 0) > 16384
  )
    return false;
  peer.cursor = now;
  return true;
}

export function acceptFrameAck(ws: WebSocket, peer: Peer, msg: Command) {
  if (peer.frameWindow && acknowledgeFrame(peer.frameWindow, 'count' in msg ? msg.count : undefined)) {
    ws.serializeAttachment(peer);
  }
}

export function sendPeerBroadcast(ws: WebSocket, text: string, frame: boolean) {
  try {
    if (!frame || allowPeerFrame(ws)) ws.send(text);
  } catch {
    try {
      ws.close(1011, 'Socket unavailable');
    } catch {
      // Socket may already be closed.
    }
  }
}
