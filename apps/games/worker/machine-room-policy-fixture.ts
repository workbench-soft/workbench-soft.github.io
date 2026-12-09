import { runRoom, runHooks } from './machine-run-control-fixture.ts';
import { MachinePeers } from './machine-peers.ts';
import { roomCommand } from './machine-room-command.ts';
import type { Peer } from './machine-peer-access.ts';
import type { RoomRole } from './machine-member-capability.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import { POLICY_COMMAND, type PolicyPatch } from '../src/shared/machine-room-policy.ts';
import { TRANSPORT_COMMAND, type TransportOperation } from '../src/shared/machine-transport-command.ts';

export type Packet = Record<string, unknown>;

/** A room with real peer bookkeeping and fake sockets for each role. */
export async function policyRoom() {
  const { session, storage } = await runRoom();
  const sockets: WebSocket[] = [];
  const sent: { ws: WebSocket; packet: Packet }[] = [];
  const peers = new MachinePeers({
    getWebSockets: () => sockets,
    acceptWebSocket: (ws: WebSocket) => sockets.push(ws),
  } as unknown as DurableObjectState);
  function socket(role?: RoomRole) {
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
    peers.accept(ws, role ? { role, participantId: crypto.randomUUID() } : undefined);
    return ws;
  }
  const owner = socket('owner'),
    editor = socket('editor'),
    viewer = socket('viewer');
  const states = { count: 0 };
  const send = (ws: WebSocket, msg: Packet) =>
    roomCommand(session, peers, ws, msg as never, runHooks, () => states.count++);
  const last = (ws: WebSocket) => sent.filter((item) => item.ws === ws).at(-1)?.packet;
  sent.length = 0;
  return { session, storage, peers, sent, owner, editor, viewer, socket, send, last, states };
}

export function policyCommand(session: MachineRoomSession, patch: PolicyPatch, commandId = crypto.randomUUID()) {
  return { t: POLICY_COMMAND, v: 1, commandId, expectedPolicyRev: session.policy.current.rev, patch };
}

export function transportCommand(session: MachineRoomSession, op: TransportOperation, extra: Packet = {}) {
  return {
    t: TRANSPORT_COMMAND,
    v: 1,
    commandId: crypto.randomUUID(),
    expectedRev: session.record.rev,
    expectedControlRev: session.controls.revision,
    ...(session.sim.clock.runId ? { runId: session.sim.clock.runId } : {}),
    op,
    ...extra,
  };
}
