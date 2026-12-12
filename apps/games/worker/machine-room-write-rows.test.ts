import { describe, expect, it } from 'vitest';
import { historyDo, historyRestart, historyRoom } from './machine-history-fixture.ts';
import { MEMBER_RECEIPTS_KEY, RECEIPTS_KEY } from './machine-edit-receipts.ts';
import { ROOM_KEY } from './machine-room-storage.ts';

// Each storage key a put names is one billed Durable Object row.
describe('room edit write rows', () => {
  it('leaves unchanged mirrors and the other receipt journal unwritten', async () => {
    const { session, storage } = await historyRoom();
    const part = session.record.design.parts[0];
    expect(
      await historyDo(session, { t: 'edit', base: session.record.design.parts[0], part: { ...part, x: part.x + 20 } }),
    ).toMatchObject({
      t: 'edit-ack',
      rev: 6,
    });
    const keys = Object.keys(storage.last);
    expect(keys).toEqual(expect.arrayContaining([ROOM_KEY, 'design', 'rev', MEMBER_RECEIPTS_KEY]));
    expect(keys).not.toContain('level');
    expect(keys).not.toContain('won');
    expect(keys).not.toContain(RECEIPTS_KEY);
  });

  it('still reloads the room, its mirrors and both journals after the lean writes', async () => {
    const { session, storage } = await historyRoom();
    const part = session.record.design.parts[0];
    await historyDo(session, { t: 'edit', base: session.record.design.parts[0], part: { ...part, x: part.x + 20 } });
    await historyDo(session, { t: 'edit', base: session.record.design.parts[0], part: { ...part, x: part.x + 40 } });
    const recovered = await historyRestart(storage);
    expect(recovered.record).toEqual(session.record);
    expect(recovered.receipts).toEqual(session.receipts);
    expect(storage.values.get('level')).toBe(session.record.level);
    expect(storage.values.get('won')).toBe(session.record.won);
  });
});
