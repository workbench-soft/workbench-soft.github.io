import type { Participant } from './machine-member-capability.ts';
import { MAX_UNACKED_FRAMES } from './machine-frame-window.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { MachinePeers } from './machine-peers.ts';
import type { Peer } from './machine-peer-access.ts';
import { closePeer } from './machine-peer-frame.ts';
import { samePublication, type PublishedRoomCursor } from './machine-peer-publication.ts';
import { runControlView } from './machine-run-control-view.ts';

// Hibernated sockets outlive the Durable Object instance. Preserve sockets
// already observing the exact durable idle state, but never let a stale
// running stream issue commands or retain its old frame sequence after wake.
export function reconcileRecoveredPeers(
  session: MachineRoomSession,
  peers: MachinePeers,
  roster?: readonly Participant[],
) {
  const roles = roster && new Map(roster.map((member) => [member.participantId, member.role] as const));
  const current: PublishedRoomCursor = { rev: session.record.rev, run: runControlView(session) };
  let reconnect = 0;
  for (const ws of peers.sockets()) {
    const { publishedRun: previous, member, frameWindow } = ws.deserializeAttachment() as Peer;
    const roleChanged = member && roles && roles.get(member.participantId) !== member.role;
    const blocked = frameWindow && frameWindow.sent - frameWindow.acknowledged >= MAX_UNACKED_FRAMES;
    if (
      !roleChanged &&
      !blocked &&
      previous?.run &&
      previous.run.phase !== 'running' &&
      samePublication(previous, current)
    )
      continue;
    closePeer(ws, 1012, 'Workshop restored; reconnect to synchronize');
    reconnect++;
  }
  if (reconnect) peers.announce();
  return reconnect;
}
