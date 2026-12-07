import { runRoom, RUN_ACTOR } from './machine-run-control-fixture.ts';
import { MachinePeers } from './machine-peers.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { checkpointHooks } from './machine-room-checkpoint-hooks.ts';
import { sendRoomSnapshot } from './machine-room-snapshot.ts';
import type { RunControlView } from '../src/shared/machine-run-control-command.ts';
import type { Blueprint, Body } from '../src/shared/machine.ts';
import type { Peer } from './machine-peer-access.ts';

export function publicationGate<T = void>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
export type PublishedRun = {
  t: string;
  count?: number;
  rev?: number;
  won?: boolean;
  runControl?: RunControlView;
  live?: Body[];
};
export async function publicationRoom(design?: Blueprint, level = 0) {
  const finish = { parts: [{ id: 'challenge-ball', kind: 'ball' as const, x: 650, y: 400, a: 0 }], links: [] };
  const { session, storage } = await runRoom(design ?? finish, level),
    sockets: WebSocket[] = [],
    sent: { ws: WebSocket; message: PublishedRun }[] = [],
    failures: { tick: number; pendingVictory: boolean }[] = [];
  function socket() {
    let attachment: Peer | undefined;
    const ws = {
      readyState: 1,
      deserializeAttachment: () => attachment,
      serializeAttachment: (value: Peer) => {
        attachment = value;
      },
      send: (value: string) => sent.push({ ws, message: JSON.parse(value) as PublishedRun }),
      close: () => {},
    } as unknown as WebSocket;
    return ws;
  }
  const peers = new MachinePeers({
    getWebSockets: () => sockets,
    acceptWebSocket: (ws: WebSocket) => sockets.push(ws),
  } as unknown as DurableObjectState);
  const existing = socket();
  peers.accept(existing, { participantId: RUN_ACTOR, role: 'editor' });
  const queue = new RoomQueue(),
    sendState = (target?: WebSocket) => sendRoomSnapshot(session, peers, target),
    failed = () => {
      failures.push({ tick: session.sim.clock.tick, pendingVictory: session.sim.won && !session.record.won });
      sendState();
    };
  const hooks = checkpointHooks(session, peers, queue, () => sendState(), failed);
  return { session, storage, socket, peers, existing, queue, sendState, hooks, sent, failures };
}
