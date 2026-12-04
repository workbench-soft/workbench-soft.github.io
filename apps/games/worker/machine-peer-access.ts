import type { Participant } from './machine-member-capability.ts';

import { reserveFrame, type FrameWindow } from './machine-frame-window.ts';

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

export function allowPeerFrame(ws: WebSocket): boolean {
  const peer = ws.deserializeAttachment() as Peer;
  if (!peer.frameWindow) return true;
  if (!reserveFrame(peer.frameWindow)) {
    peer.revoked = true;
    ws.serializeAttachment(peer);
    console.warn('KINETIC_FRAME_BACKPRESSURE', { pendingFrames: peer.frameWindow.sent - peer.frameWindow.acknowledged });
    ws.close(1013, 'Frame acknowledgement stalled');
    return false;
  }
  ws.serializeAttachment(peer);
  return true;
}
