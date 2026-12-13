import { roomState } from './machine-room-state.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import { runControlCapabilities, uncommittedVictory } from './machine-run-control-view.ts';
import { recordsView } from './machine-room-records.ts';

export type SnapshotPeers = {
  sockets(): WebSocket[];
  actorId(ws: WebSocket): string | undefined;
  send(value: unknown, ws?: WebSocket): void;
};

// Each participant receives only their own history heads, never stored patches
// or another participant's command identifiers.
export function sendRoomSnapshot(session: MachineRoomSession, peers: SnapshotPeers, target?: WebSocket) {
  // The queued victory commit or rollback will publish to all admitted peers.
  if (uncommittedVictory(session)) return;
  const sockets = peers.sockets();
  const state = {
    ...roomState(session.record, session.sim, sockets.length, session.campaign.count, session.rounds.current),
    ...runControlCapabilities(session),
    policy: session.policy.view(),
  };
  const summaries = new Map<string | undefined, ReturnType<typeof session.history.view>>();
  for (const ws of target ? [target] : sockets) {
    const actorId = peers.actorId(ws);
    if (!summaries.has(actorId)) summaries.set(actorId, session.history.view(session.record, actorId));
    const history = summaries.get(actorId);
    try {
      peers.send({ ...state, ...recordsView(session, actorId), ...(history ? { history } : {}) }, ws);
    } catch {
      try {
        ws.close(1011, 'Socket unavailable');
      } catch {
        // A broken peer must not prevent other participants receiving this state.
      }
    }
  }
}
