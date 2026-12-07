import { markPeerClosing, type Peer } from './machine-peer-access.ts';
import { samePublication, type PublishedRoomCursor } from './machine-peer-publication.ts';
import { acknowledgeFrame, reserveFrame } from './machine-frame-window.ts';

export function isFrame(value: unknown) {
  return !!value && typeof value === 'object' && 't' in value && value.t === 'frame';
}

export function acceptFrameAck(ws: WebSocket, peer: Peer, msg: object) {
  if (peer.frameWindow && acknowledgeFrame(peer.frameWindow, 'count' in msg ? msg.count : undefined))
    ws.serializeAttachment(peer);
}

export function closePeer(ws: WebSocket, code: number, reason: string) {
  markPeerClosing(ws);
  try {
    const peer = ws.deserializeAttachment() as Peer | null;
    if (peer) ws.serializeAttachment({ ...peer, revoked: true });
  } catch {
    // Still attempt to close when attachment storage is unavailable.
  }
  try {
    ws.close(code, reason);
  } catch {
    // A failed close does not make this socket eligible for further broadcasts.
  }
}

export function sendPeerMessage(ws: WebSocket, text: string, frame: boolean, publication?: PublishedRoomCursor) {
  try {
    if (frame || publication) {
      const peer = ws.deserializeAttachment() as Peer;
      let changed = false;
      if (frame && peer.frameWindow) {
        if (!reserveFrame(peer.frameWindow)) {
          console.warn('KINETIC_FRAME_BACKPRESSURE', {
            pendingFrames: peer.frameWindow.sent - peer.frameWindow.acknowledged,
          });
          closePeer(ws, 1013, 'Frame acknowledgement stalled');
          return;
        }
        changed = true;
      }
      if (publication && !samePublication(peer.publishedRun, publication)) {
        peer.publishedRun = publication;
        changed = true;
      }
      if (changed) ws.serializeAttachment(peer);
    }
    ws.send(text);
  } catch {
    closePeer(ws, 1011, 'Socket unavailable');
  }
}
