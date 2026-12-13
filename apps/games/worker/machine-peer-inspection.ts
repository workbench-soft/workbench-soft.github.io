import type { InspectionCommand } from '../src/shared/machine-inspection-protocol.ts';
import type { Peer } from './machine-peer-access.ts';
import { consumeEdit } from './machine-rate-limit.ts';
import { SERVER_TEXT } from './machine-run-notices.ts';

export function consumeInspection(ws: WebSocket, peer: Peer, command: InspectionCommand, now: number) {
  if (command.t === 'inspect-subscribe' && command.partId === null) return true;
  peer.read ??= { last: 0 };
  const allowed =
    consumeEdit(peer.read, now) &&
    (command.t !== 'replay-request' || peer.replayAt === undefined || now - peer.replayAt >= 2000);
  if (allowed && command.t === 'replay-request') peer.replayAt = now;
  ws.serializeAttachment(peer);
  if (!allowed)
    ws.send(
      JSON.stringify({
        t: 'inspection-error',
        v: 1,
        requestId: command.requestId,
        code: 'inspectionWait',
        message: SERVER_TEXT.inspectionWait,
      }),
    );
  return allowed;
}
