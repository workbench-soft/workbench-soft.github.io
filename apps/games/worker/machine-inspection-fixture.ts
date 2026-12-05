import { runRoom, runEnvelope, RUN_ACTOR, runHooks } from './machine-run-control-fixture.ts';
import { MachinePeers } from './machine-peers.ts';
import { MachineInspection } from './machine-inspection-session.ts';
import { roomCommand } from './machine-room-command.ts';
import type { Peer } from './machine-peer-access.ts';
import type { RoomRole } from './machine-member-capability.ts';
import type { Blueprint } from '../src/shared/machine.ts';
import type { InspectionFrame } from '../src/shared/machine-inspection-protocol.ts';

export async function inspectionRoom(design?: Blueprint, level = -1) {
  const { session, storage } = await runRoom(design, level),
    sockets: WebSocket[] = [];
  const sent: { ws: WebSocket; packet: Record<string, unknown> }[] = [];
  const peers = new MachinePeers({
    getWebSockets: () => sockets,
    acceptWebSocket: (ws: WebSocket) => sockets.push(ws),
  } as unknown as DurableObjectState);
  function socket(role: RoomRole = 'viewer') {
    let attachment: Peer;
    const ws = {
      readyState: 1,
      deserializeAttachment: () => attachment,
      serializeAttachment: (value: Peer) => {
        attachment = value;
      },
      send: (value: string) => sent.push({ ws, packet: JSON.parse(value) }),
      close: () => {},
    } as unknown as WebSocket;
    peers.accept(ws, { role, participantId: role === 'editor' ? RUN_ACTOR : crypto.randomUUID() });
    return ws;
  }
  const editor = socket('editor'),
    viewer = socket(),
    other = socket(),
    inspection = new MachineInspection();
  const hooks = {
    ...runHooks,
    broadcast: (value: unknown) => peers.broadcast(value),
    observed: (force = false) => inspection.capture(session, peers, force),
    frameBudget: () => inspection.frameBudget,
  };
  const frames = (ws: WebSocket) =>
    sent
      .filter((item) => item.ws === ws && item.packet.t === 'inspection')
      .map((item) => item.packet as unknown as InspectionFrame);
  const subscribe = (ws = viewer, partId: string | null = 'ball', requestId = crypto.randomUUID()) =>
    inspection.handle(session, peers, ws, { t: 'inspect-subscribe', v: 1, requestId, partId });
  const step = () => roomCommand(session, peers, editor, runEnvelope(session), hooks, () => {});
  sent.length = 0;
  return { session, storage, peers, sent, editor, viewer, other, inspection, hooks, frames, subscribe, step };
}
