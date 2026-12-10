import type { MachineRoomSession } from './machine-room-session.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { RECEIPTS_KEY, MEMBER_RECEIPTS_KEY, readReceiptJournals } from './machine-edit-receipts.ts';
import { HISTORY_KEY } from './machine-history-record.ts';
import { restoreCheckpoint } from './machine-checkpoint-storage.ts';

export async function loadSession(session: MachineRoomSession, storage: RoomStorage) {
  const { record, campaign, history, controls, sim } = session;
  await campaign.load(storage, record);
  const entries = await storage.get([RECEIPTS_KEY, MEMBER_RECEIPTS_KEY, HISTORY_KEY]);
  const receipts = readReceiptJournals(entries, record.rev);
  await history.load(entries.get(HISTORY_KEY), record);
  await controls.load(storage, record);
  await session.campaign.rounds.load(storage, record);
  sim.reset(record.design);
  sim.won = record.won;
  sim.clock.speed = controls.speed;
  sim.controlRev = controls.revision;
  await restoreCheckpoint(storage, record, sim, controls);
  return receipts;
}
