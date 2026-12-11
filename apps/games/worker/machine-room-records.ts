import type { ActivityEntry, SnapshotSummary } from '../src/shared/machine-room-records.ts';
import { RoomSnapshots } from './machine-room-snapshot-store.ts';
import { actorLabel, roomActivity, type Roster } from './machine-room-activity.ts';
import type { MachineRoomSession } from './machine-room-session.ts';

type RoomRecords = { snapshots: RoomSnapshots; roster: () => Roster };
const records = new WeakMap<MachineRoomSession, RoomRecords>();

/** Named snapshots and the roster used to label activity, kept beside each room session. */
export function roomRecords(session: MachineRoomSession): RoomRecords {
  let value = records.get(session);
  if (!value) {
    value = { snapshots: new RoomSnapshots(), roster: () => undefined };
    records.set(session, value);
  }
  return value;
}

/** Loads the snapshot index (a read only) and binds the member roster for labels. */
export async function bindRoomRecords(session: MachineRoomSession, roster: () => Roster) {
  const value = roomRecords(session);
  value.roster = roster;
  await value.snapshots.ready(session.storage);
}

/** What one socket sees: activity and snapshots labelled by roster position, never by id. */
export function recordsView(
  session: MachineRoomSession,
  viewer?: string,
): { activity: ActivityEntry[]; snapshots: SnapshotSummary[] } {
  const { snapshots, roster } = roomRecords(session);
  const members = roster();
  return {
    activity: roomActivity(session.receipts, members, viewer),
    snapshots: snapshots.list().map((entry) => ({
      ...actorLabel(members, entry.by, viewer),
      id: entry.id,
      name: entry.name,
      at: entry.at,
      rev: entry.rev,
      level: entry.level,
      ...(entry.auto ? { auto: true as const } : {}),
    })),
  };
}
