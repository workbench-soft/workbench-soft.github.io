import type { Participant } from './machine-member-capability.ts';
import type { InspectionAttachment } from './machine-inspection-attachment.ts';
import type { FrameWindow } from './machine-frame-window.ts';
import type { PublishedRoomCursor } from './machine-peer-publication.ts';
import type { InvalidBucket } from './machine-peer-junk.ts';

export type Peer = {
  id: string;
  last: number;
  cursor: number;
  tokens?: number;
  read?: { last: number; tokens?: number };
  replayAt?: number;
  inspection?: InspectionAttachment;
  member?: Participant;
  revoked?: boolean;
  frameWindow?: FrameWindow;
  publishedRun?: PublishedRoomCursor;
  invalid?: InvalidBucket;
  seat?: number;
};

const closedPeers = new WeakSet<WebSocket>();
const closingPeers = new WeakSet<WebSocket>();
export const markPeerClosing = (ws: WebSocket) => closingPeers.add(ws);

export function activePeer(ws: WebSocket): boolean {
  if (closedPeers.has(ws) || closingPeers.has(ws)) return false;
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
  if (closedPeers.has(ws)) return false;
  closedPeers.add(ws);
  try {
    ws.close();
  } catch {
    // Already closed or failed sockets still need room cleanup.
  }
  return true;
}
