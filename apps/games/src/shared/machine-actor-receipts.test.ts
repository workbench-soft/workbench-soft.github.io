import { describe, expect, it } from 'vitest';
import { MachineRoomSession } from '../../worker/machine-room-session.ts';
import * as journal from '../../worker/machine-edit-receipts.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import type { EditEnvelope } from './machine-edit-envelope.ts';

const actorA = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
const actorB = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const commandId = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
const command = (rev: number, id: string): EditEnvelope => ({
  t: 'edit-command',
  v: 1,
  commandId,
  expectedRev: rev,
  edit: { t: 'put', part: { id, kind: 'ball', x: 100, y: 100, a: 0 } },
});

function storage() {
  const values = new Map<string, unknown>();
  const adapter: RoomStorage = {
    get: async (keys) => new Map(keys.filter((key) => values.has(key)).map((key) => [key, values.get(key)])),
    put: async (entries) => {
      for (const [key, value] of Object.entries(entries)) values.set(key, structuredClone(value));
    },
  };
  return { adapter, values };
}

const hooks = {
  hasPeers: () => false,
  broadcast: () => undefined,
  changed: () => undefined,
  victory: () => undefined,
};

describe('Kinetic authenticated edit receipts', () => {
  it('scopes equal command IDs to different participants and replays only their own receipts', async () => {
    const { adapter, values } = storage();
    const session = new MachineRoomSession(adapter);
    await session.load();
    await session.transport({ t: 'level', level: -1 }, hooks);
    const first = command(session.record.rev, 'ball-a');
    const ackA = await session.versionedEdit(first, actorA);
    expect(ackA).toMatchObject({ t: 'edit-ack' });
    expect(await session.versionedEdit(first, actorB)).toMatchObject({ reason: 'conflict' });
    expect(await session.versionedEdit(first)).toMatchObject({ reason: 'conflict' });
    const second = command(session.record.rev, 'ball-b');
    const ackB = await session.versionedEdit(second, actorB);
    expect(ackB).toMatchObject({ t: 'edit-ack' });
    expect(await session.versionedEdit(second, actorA)).toMatchObject({ reason: 'id-reused' });
    expect(values.get(journal.MEMBER_RECEIPTS_KEY)).toHaveLength(2);
    // An unchanged empty legacy journal is skipped to save a row; readers treat a missing key as empty.
    expect(values.get(journal.RECEIPTS_KEY) ?? []).toEqual([]);
    const recovered = new MachineRoomSession(adapter);
    await recovered.load();
    expect(await recovered.versionedEdit(first, actorA)).toEqual(ackA);
    expect(await recovered.versionedEdit(second, actorB)).toEqual(ackB);
    expect(recovered.record).toEqual(session.record);
  });

  it('preserves legacy receipts without attributing them to authenticated participants', async () => {
    const { adapter, values } = storage();
    const session = new MachineRoomSession(adapter);
    await session.load();
    await session.transport({ t: 'level', level: -1 }, hooks);
    const first = command(session.record.rev, 'legacy-ball');
    const ack = await session.versionedEdit(first);
    values.delete(journal.MEMBER_RECEIPTS_KEY);
    const recovered = new MachineRoomSession(adapter);
    await recovered.load();
    expect(await recovered.versionedEdit(first)).toEqual(ack);
    expect(await recovered.versionedEdit(first, actorA)).toMatchObject({ reason: 'conflict' });
    expect(await recovered.versionedEdit(command(recovered.record.rev, 'member-ball'), actorA)).toMatchObject({
      t: 'edit-ack',
    });
    expect(values.get(journal.RECEIPTS_KEY)).toHaveLength(1);
    expect(values.get(journal.MEMBER_RECEIPTS_KEY)).toHaveLength(1);
  });

  it('validates actor-scoped records and rejects duplicate actor-command pairs', () => {
    const receipt = { commandId, fingerprint: 'a'.repeat(64), rev: 1, actorId: actorA };
    expect(journal.decodeReceipts([receipt, { ...receipt, actorId: actorB }], 1, true)).toHaveLength(2);
    expect(() => journal.decodeReceipts([receipt, receipt], 1, true)).toThrow('Invalid Kinetic edit receipts');
    expect(() => journal.decodeReceipts([receipt], 1)).toThrow('Invalid Kinetic edit receipts');
    expect(() => journal.decodeReceipts([{ ...receipt, actorId: 'fake' }], 1, true)).toThrow(
      'Invalid Kinetic edit receipts',
    );
  });
});
