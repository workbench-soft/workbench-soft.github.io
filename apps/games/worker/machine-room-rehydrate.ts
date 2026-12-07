import type { MachineRoomSession } from './machine-room-session.ts';
import type { MachinePeers } from './machine-peers.ts';
import type { Peer } from './machine-peer-access.ts';
import { closePeer } from './machine-peer-frame.ts';
import { samePublication, type PublishedRoomCursor } from './machine-peer-publication.ts';
import { runControlView } from './machine-run-control-view.ts';

// Hibernated sockets outlive the Durable Object instance. Preserve sockets
// already observing the exact durable idle state, but never let a stale
// running stream issue commands or retain its old frame sequence after wake.
export function reconcileRecoveredPeers(session: MachineRoomSession, peers: MachinePeers) {
  const current: PublishedRoomCursor = { rev: session.record.rev, run: runControlView(session) };
  let reconnect = 0;
  for (const ws of peers.sockets()) {
    const previous = (ws.deserializeAttachment() as Peer).publishedRun;
    if (previous?.run.phase !== 'running' && samePublication(previous, current)) continue;
    closePeer(ws, 1012, 'Workshop restored; reconnect to synchronize');
    reconnect++;
  }
  if (reconnect) peers.announce();
  return reconnect;
}
