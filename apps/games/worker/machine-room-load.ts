import { bindCheckpointTiming } from './machine-checkpoint-timing.ts';
import type { MachineInspection } from './machine-inspection-session.ts';
import type { MachinePeers } from './machine-peers.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import { reconcileRecoveredPeers } from './machine-room-rehydrate.ts';
import { CHECKPOINT_UNSAVED } from './machine-checkpoint-recovery.ts';
import { serverNotice } from './machine-run-notices.ts';
import { telemetryVersion } from './kinetic-telemetry.ts';
import { bindRoomTelemetry, roomEvent } from './kinetic-room-telemetry.ts';
import { bindRoomRecords } from './machine-room-records.ts';

export type RoomParts = {
  session: MachineRoomSession;
  peers: MachinePeers;
  members: RoomMembers;
  inspection: MachineInspection;
};

export async function loadMachineRoom(env: unknown, room: RoomParts) {
  telemetryVersion(env);
  bindRoomTelemetry(room.peers, room.session.sim);
  bindCheckpointTiming(room.session.storage, room.peers);
  await room.session.load();
  const roster = await room.members.roster();
  room.peers.prune(roster);
  await bindRoomRecords(room.session, () => room.members.cached());
  reconcileRecoveredPeers(room.session, room.peers, roster);
  room.inspection.restore(room.peers);
  roomEvent(room.peers, 'room_start', {
    sockets: room.peers.sockets().length,
    phase: room.session.sim.phase,
    unsaved: room.session.sim.recoveryNotice === CHECKPOINT_UNSAVED,
  });
}

export function roomSaveFailedNotice(room: Pick<RoomParts, 'session' | 'peers'>) {
  const unsaved = room.session.sim.recoveryNotice === CHECKPOINT_UNSAVED;
  roomEvent(room.peers, 'save_failed', { phase: room.session.sim.phase, unsaved });
  room.peers.broadcast(serverNotice(unsaved ? 'checkpointUnsaved' : 'roomSaveFailed'));
}
