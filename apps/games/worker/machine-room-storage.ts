import { timedRoomWrite } from './machine-checkpoint-timing.ts';
import { isRoomRecord, migrateRoomRecord, type RoomRecord } from '../src/shared/machine-room-record.ts';

import { receiptWrites, type EditReceipt } from './machine-edit-receipts.ts';
import type { VerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';
import { CAMPAIGN_KEY } from './machine-room-campaign.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';

export type RoomStorage = {
  get(keys: string[]): Promise<Map<string, unknown>>;
  put(entries: Record<string, unknown>): Promise<void>;
  getAlarm?(): Promise<number | null>;
  setAlarm?(when: number): Promise<void>;
};

export const ROOM_KEY = 'room-v1';
const KEY = ROOM_KEY;
const LEGACY = ['design', 'rev', 'level', 'won'];

/** Every key is a billed row, so mirrors that already hold the value of `previous` stay unwritten. */
export function roomWrites(record: RoomRecord, previous?: RoomRecord) {
  const { design, rev, level, won } = record;
  return {
    [KEY]: record,
    design,
    rev,
    ...(previous?.level === level ? {} : { level }),
    ...(previous?.won === won ? {} : { won }),
    [CHECKPOINT_KEY]: null,
  };
}

/** What storage already holds, so a save can skip keys that would not change. */
export type StoredRoom = { record: RoomRecord; receipts: EditReceipt[] };

// Mirror legacy fields in the same atomic multi-key write for rollback compatibility.
export async function saveRoom(
  storage: RoomStorage,
  record: RoomRecord,
  receipts?: EditReceipt[],
  campaign?: VerifiedCredits,
  progressWrites: Record<string, unknown> = {},
  stored?: StoredRoom,
): Promise<void> {
  await timedRoomWrite(
    storage,
    {
      ...roomWrites(record, stored?.record),
      ...(receipts ? receiptWrites(receipts, stored?.receipts) : {}),
      ...(campaign ? { [CAMPAIGN_KEY]: campaign } : {}),
      ...progressWrites,
    },
    'room',
    !!progressWrites[CHECKPOINT_KEY],
  );
}

export async function loadRoom(storage: RoomStorage): Promise<RoomRecord> {
  const entries = await storage.get([KEY, ...LEGACY]);
  const current = entries.get(KEY);
  if (current !== undefined) {
    if (!isRoomRecord(current)) throw new Error('Unsupported or invalid Kinetic room record');
    // Legacy rollback builds may have updated the mirrored fields.
    const legacy = new Map(entries);
    legacy.delete(KEY);
    if (legacy.size !== LEGACY.length) throw new Error('Incomplete Kinetic room mirror');
    const mirrored = migrateRoomRecord(legacy);
    if (JSON.stringify(current) !== JSON.stringify(mirrored)) {
      if (mirrored.rev < current.rev) throw new Error('Stale Kinetic room mirror');
      await saveRoom(storage, mirrored);
      return mirrored;
    }
    return current;
  }
  const record = migrateRoomRecord(entries);
  if (entries.size) await storage.put({ 'room-legacy-backup': Object.fromEntries(entries) });
  await saveRoom(storage, record);
  return record;
}
