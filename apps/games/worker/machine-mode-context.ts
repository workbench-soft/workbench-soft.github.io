import type { RoomRole } from '../src/shared/machine-participant.ts';
import { hostWake } from '../src/shared/machine-mode-turns.ts';
import type { ModeState } from '../src/shared/machine-mode-types.ts';
import type { Peer } from './machine-peer-access.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { modeRuntime, type ModeRuntime } from './machine-mode-store.ts';

export type ModePeers = {
  sockets(): WebSocket[];
  actorId(ws: WebSocket): string | undefined;
  send(value: unknown, ws?: WebSocket): void;
};
export type ModeContext = {
  session: MachineRoomSession;
  peers: ModePeers;
  storage: RoomStorage;
  now?: () => number;
  sendState?: (target?: WebSocket) => void;
  // Runs room work in the room's single queue (evaluation results, wake-ups).
  enqueue?: (work: () => Promise<void>) => Promise<void>;
};

export const runtimeOf = (ctx: ModeContext): Promise<ModeRuntime> =>
  modeRuntime(ctx.session, ctx.storage, ctx.session.record.level);
export const nowOf = (ctx: ModeContext) => (ctx.now ?? Date.now)();

export function accessRole(ws: WebSocket): RoomRole | undefined {
  return (ws.deserializeAttachment() as Peer | null)?.member?.role;
}

// Only authenticated owners and editors play a mode; viewers only watch.
export function playerId(ctx: ModeContext, ws: WebSocket): string | undefined {
  const role = accessRole(ws);
  return role === 'owner' || role === 'editor' ? ctx.peers.actorId(ws) : undefined;
}

export function connectedIds(ctx: ModeContext): Set<string> {
  const ids = new Set<string>();
  for (const ws of ctx.peers.sockets()) {
    const id = playerId(ctx, ws);
    if (id) ids.add(id);
  }
  return ids;
}

// The room owner hosts whenever connected; otherwise the recorded host stays through a short
// absence, or the earliest player takes over so a round never lacks a host.
export function resolveHost(ctx: ModeContext, state: ModeState): string | undefined {
  for (const ws of ctx.peers.sockets()) if (accessRole(ws) === 'owner') return ctx.peers.actorId(ws);
  const connected = connectedIds(ctx);
  const due = hostWake(state);
  const held = state.mode !== 'free' && (due === undefined || nowOf(ctx) < due);
  if (state.host && (held || connected.has(state.host))) return state.host;
  return state.players.find((p) => connected.has(p.participantId))?.participantId ?? state.host;
}

export function socketsOf(ctx: ModeContext, participantId: string): WebSocket[] {
  return ctx.peers.sockets().filter((ws) => ctx.peers.actorId(ws) === participantId);
}
