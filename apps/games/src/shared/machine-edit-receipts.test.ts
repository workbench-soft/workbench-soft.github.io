import { describe, expect, it } from 'vitest';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import { appendReceipt, decodeReceipts, RECEIPT_LIMIT, RECEIPTS_KEY } from '../../worker/machine-edit-receipts.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import type { EditEnvelope } from './machine-edit-envelope.ts';

class MemoryStorage implements RoomStorage {
  readonly values = new Map<string, unknown>();
  last: Record<string, unknown> = {};
  fail = false;
  async get(keys: string[]) {
    return new Map(keys.filter((key) => this.values.has(key)).map((key) => [key, this.values.get(key)]));
  }
  async put(entries: Record<string, unknown>) {
    if (this.fail) throw new Error('Storage unavailable');
    this.last = structuredClone(entries);
    for (const [key, value] of Object.entries(this.last)) this.values.set(key, value);
  }
}

const hooks = {
  hasPeers: () => false,
  broadcast: () => undefined,
  changed: () => undefined,
  victory: () => undefined,
};
const id = (i: number) => '00000000-0000-4000-8000-' + String(i).padStart(12, '0');
const edit = (expectedRev: number, n = 1): EditEnvelope => ({
  t: 'edit-command',
  v: 1,
  commandId: id(n),
  expectedRev,
  edit: { t: 'put', part: { id: 'new-ball', kind: 'ball', x: 100, y: 100, a: 0 } },
});

async function workshop(storage: MemoryStorage) {
  const session = new MachineRoomSession(storage);
  await session.load();
  await session.transport({ t: 'level', level: -1 }, hooks);
  return session;
}

describe('Kinetic durable edit receipts', () => {
  it('commits design and receipt together and replays the same ack after a restart', async () => {
    const storage = new MemoryStorage();
    const session = await workshop(storage);
    const envelope = edit(session.record.rev);
    const ack = await session.versionedEdit(envelope);
    expect(ack).toEqual({ t: 'edit-ack', commandId: envelope.commandId, rev: envelope.expectedRev + 1 });
    expect(storage.last['room-v1']).toEqual(session.record);
    expect(storage.last[RECEIPTS_KEY]).toHaveLength(1);
    const recovered = new MachineRoomSession(storage);
    await recovered.load();
    const before = storage.last;
    expect(await recovered.versionedEdit(envelope)).toEqual(ack);
    expect(storage.last).toBe(before);
    expect(recovered.record).toEqual(session.record);
  });

  it('rejects stale revisions and changed payload under the same command ID', async () => {
    const storage = new MemoryStorage();
    const session = await workshop(storage);
    const envelope = edit(session.record.rev);
    await session.versionedEdit(envelope);
    const before = storage.last;
    expect(await session.versionedEdit(edit(envelope.expectedRev, 2))).toMatchObject({ reason: 'conflict' });
    expect(await session.versionedEdit({ ...envelope, expectedRev: session.record.rev })).toMatchObject({
      reason: 'id-reused',
    });
    expect(storage.last).toBe(before);
  });

  it('does not acknowledge or retain a receipt on failed storage', async () => {
    const storage = new MemoryStorage();
    const session = await workshop(storage);
    const envelope = edit(session.record.rev);
    storage.fail = true;
    await expect(session.versionedEdit(envelope)).rejects.toThrow('Storage unavailable');
    expect(session.record.rev).toBe(envelope.expectedRev);
    expect(storage.values.has(RECEIPTS_KEY)).toBe(false);
    storage.fail = false;
    expect(await session.versionedEdit(envelope)).toMatchObject({ t: 'edit-ack' });
  });

  it('bounds the journal and rejects invalid saved records', () => {
    let entries = decodeReceipts(undefined, 0);
    for (let i = 1; i <= RECEIPT_LIMIT + 1; i++) {
      entries = appendReceipt(entries, { commandId: id(i), fingerprint: 'a'.repeat(64), rev: i });
    }
    expect(entries).toHaveLength(RECEIPT_LIMIT);
    expect(entries[0].rev).toBe(2);
    expect(() => decodeReceipts(entries, 0)).toThrow('Invalid Kinetic edit receipts');
  });
});
