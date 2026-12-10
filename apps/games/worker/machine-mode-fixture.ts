import { runRoom, runHooks } from './machine-run-control-fixture.ts';
import { MachinePeers } from './machine-peers.ts';
import { MachineInspection } from './machine-inspection-session.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { MachineRoomSession } from './machine-room-session.ts';
import { dispatchRoomMessage, roomModes, type RoomModes } from './machine-room-dispatch.ts';
import type { Peer } from './machine-peer-access.ts';
import type { RoomRole } from './machine-member-capability.ts';
import type { Blueprint } from '../src/shared/machine.ts';
import type { TranslationStorage } from './machine-translate-fixture.ts';
import { modeRuntime } from './machine-mode-store.ts';

type Packet = Record<string, unknown>;
export type ModeClient = { ws: WebSocket; id: string; packets: Packet[] };
const last = (client: ModeClient, t: string) => client.packets.findLast((p) => p.t === t);

// A room with real session, storage, peers and the mode dispatcher, driven by
// fake sockets. `restart` rebuilds everything from storage as after a crash.
export async function modeRoom(design?: Blueprint, level = -1) {
  const { session, storage } = await runRoom(design, level);
  return wire(session, storage);
}

function wire(session: MachineRoomSession, storage: TranslationStorage) {
  const sockets: WebSocket[] = [];
  const peers = new MachinePeers({
    getWebSockets: () => sockets,
    acceptWebSocket: (ws: WebSocket) => sockets.push(ws),
  } as unknown as DurableObjectState);
  const queue = new RoomQueue();
  let clock = 1_000_000;
  const modes: RoomModes = { ...roomModes(session, peers, storage, queue, new MachineInspection()), now: () => clock };
  modes.sendState = () => {};
  function join(role: RoomRole = 'editor', id: string = crypto.randomUUID()): ModeClient {
    let attachment: Peer;
    const packets: Packet[] = [];
    const ws = {
      readyState: 1,
      deserializeAttachment: () => attachment,
      serializeAttachment: (value: Peer) => (attachment = value),
      send: (value: string) => packets.push(JSON.parse(value)),
      close: () => {},
    } as unknown as WebSocket;
    peers.accept(ws, { role, participantId: id });
    return { ws, id, packets };
  }
  const send = (client: ModeClient, msg: Packet) =>
    queue.run(() => dispatchRoomMessage(modes, client.ws, msg as never, runHooks));
  const leave = (client: ModeClient) => sockets.splice(sockets.indexOf(client.ws), 1);
  const state = async () => (await modeRuntime(session, storage, session.record.level)).state;
  const tick = (ms: number) => (clock += ms);
  async function restart() {
    const next = new MachineRoomSession(storage);
    await next.load();
    return wire(next, storage);
  }
  return { session, storage, peers, modes, join, send, leave, state, last, tick, restart };
}

export async function startedRoom(mode: string, count: number, extra: Packet = {}, design?: Blueprint, level = -1) {
  const room = await modeRoom(design, level);
  const clients = Array.from({ length: count }, (_, i) => room.join(i === 0 ? 'owner' : 'editor'));
  for (const client of clients) await room.send(client, { t: 'mode-sync' });
  const select = { t: 'mode-select', mode, turnSeconds: 0, runPolicy: 'everyone', buildSeconds: 0, ...extra };
  await room.send(clients[0], select);
  for (const client of clients.slice(1)) await room.send(client, { t: 'mode-ready', ready: true });
  await room.send(clients[0], { t: 'mode-start' });
  return { ...room, clients };
}

export const put = (id: string, kind = 'ball', x = 200, y = 200) => ({ t: 'put', part: { id, kind, x, y, a: 0 } });
