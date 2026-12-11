import { consumeEdit } from './machine-rate-limit.ts';
import type { Peer } from './machine-peer-access.ts';
import { serverNotice } from './machine-run-notices.ts';

export function consumePeerEdit(ws: WebSocket, peer: Peer, now: number): boolean {
  if (peer.member?.role === 'viewer') {
    ws.send(JSON.stringify(serverNotice('viewOnly')));
    return false;
  }
  if (!consumeEdit(peer, now)) {
    ws.send(JSON.stringify(serverNotice('editPending')));
    return false;
  }
  ws.serializeAttachment(peer);
  return true;
}
