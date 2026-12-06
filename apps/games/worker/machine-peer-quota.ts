import { consumeEdit } from './machine-rate-limit.ts';
import type { Peer } from './machine-peer-access.ts';

export function consumePeerEdit(ws: WebSocket, peer: Peer, now: number): boolean {
  if (peer.member?.role === 'viewer') {
    ws.send(JSON.stringify({ t: 'notice', message: 'View-only member cannot edit.' }));
    return false;
  }
  if (!consumeEdit(peer, now)) {
    ws.send(JSON.stringify({ t: 'notice', message: 'Please wait for the previous edit.' }));
    return false;
  }
  ws.serializeAttachment(peer);
  return true;
}
