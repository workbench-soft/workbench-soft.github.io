import type { MachineRoomSession } from './machine-room-session.ts';
import type { MachinePeers } from './machine-peers.ts';
import type { RoomQueue } from './machine-room-queue.ts';
import { finishPeerClose } from './machine-peer-access.ts';
import { hasActivePlayers } from './machine-player-presence.ts';
import { CHECKPOINT_UNSAVED } from './machine-checkpoint-recovery.ts';
import { roomEvent } from './kinetic-room-telemetry.ts';

export async function closeRoomPeer(
  session: MachineRoomSession,
  peers: MachinePeers,
  queue: RoomQueue,
  ws: WebSocket,
  changed: () => void,
  failed: () => void,
) {
  if (!finishPeerClose(ws)) return;
  await queue.run(async () => {
    peers.disconnect(ws);
    const sockets = peers.sockets().filter((socket) => socket !== ws).length;
    roomEvent(peers, sockets ? 'socket_close' : 'room_empty', { sockets, running: session.sim.running });
    if (hasActivePlayers(peers)) return;
    if (!session.sim.running && session.sim.recoveryNotice !== CHECKPOINT_UNSAVED) return;
    try {
      await session.pause();
      // Remaining viewers must receive the committed paused run, not stale running controls.
      changed();
    } catch {
      failed();
    }
  });
}
