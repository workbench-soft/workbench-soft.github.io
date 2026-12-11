import { policyRoom, type Packet } from './machine-room-policy-fixture.ts';
import { bindRoomRecords, recordsView, roomRecords } from './machine-room-records.ts';
import { SNAPSHOT_COMMAND } from '../src/shared/machine-room-records.ts';
import type { MachineRoomSession } from './machine-room-session.ts';
import type { Participant } from './machine-member-capability.ts';

/** A policy room with the snapshot index loaded and a roster of its three members. */
export async function snapshotRoom() {
  const room = await policyRoom();
  const members = [room.owner, room.editor, room.viewer].map(
    (ws) => (ws.deserializeAttachment() as { member: Participant }).member,
  );
  await bindRoomRecords(room.session, () => members);
  const rows = () => Object.keys(room.storage.last).length;
  const view = (ws?: WebSocket) => recordsView(room.session, ws && room.peers.actorId(ws));
  const packets = (t: string) => room.sent.filter((item) => item.packet.t === t);
  return { ...room, members, rows, view, packets, snapshots: roomRecords(room.session).snapshots };
}

export const saveCommand = (name: string, extra: Packet = {}) => ({
  t: SNAPSHOT_COMMAND,
  v: 1,
  commandId: crypto.randomUUID(),
  op: 'save',
  name,
  ...extra,
});

export const restoreCommand = (session: MachineRoomSession, id: string, extra: Packet = {}) => ({
  t: SNAPSHOT_COMMAND,
  v: 1,
  commandId: crypto.randomUUID(),
  op: 'restore',
  id,
  expectedRev: session.record.rev,
  ...extra,
});

export const fetchCommand = (id: string) => ({
  t: SNAPSHOT_COMMAND,
  v: 1,
  commandId: crypto.randomUUID(),
  op: 'fetch',
  id,
});
