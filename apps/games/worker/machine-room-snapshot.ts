import { roomState } from './machine-room-state.ts';
import type { MachineRoomSession } from './machine-room-session.ts';

export type SnapshotPeers = {
  sockets(): WebSocket[];
  actorId(ws: WebSocket): string | undefined;
  send(value: unknown, ws?: WebSocket): void;
};

// Each participant receives only their own history heads, never stored patches
// or another participant's command identifiers.
export function sendRoomSnapshot(session: MachineRoomSession, peers: SnapshotPeers, target?: WebSocket) {
  const sockets = peers.sockets();
  const state = roomState(session.record, session.sim, sockets.length, session.campaign.count);
  const summaries = new Map<string | undefined, ReturnType<typeof session.history.view>>();
  for (const ws of target ? [target] : sockets) {
    const actorId = peers.actorId(ws);
    if (!summaries.has(actorId)) summaries.set(actorId, session.history.view(session.record, actorId));
    const history = summaries.get(actorId);
    try {
      peers.send({ ...state, ...(history ? { history } : {}) }, ws);
    } catch {
      try {
        ws.close(1011, 'Socket unavailable');
      } catch {
        // A broken peer must not prevent other participants receiving this state.
      }
    }
  }
}
