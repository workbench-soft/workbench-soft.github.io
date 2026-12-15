import { expect, it } from 'vitest';
import type { Part } from '../src/shared/machine.ts';
import { MEMBER_RECEIPTS_KEY } from './machine-edit-receipts.ts';
import { historyDo, historyRoom, historyRestart } from './machine-history-fixture.ts';
import { translation } from './machine-translate-fixture.ts';

const ball = (id: string, x: number): Part => ({ id, kind: 'ball', x, y: 200, a: 0 });

it('rejects a penetrating planar group move without any durable write or partial motion', async () => {
  const parts = [ball('a', 100), ball('b', 150), ball('obstacle', 250)];
  const { session, storage } = await historyRoom({ parts, links: [] });
  const before = structuredClone(session.record);
  const writes = storage.writes;
  expect(await historyDo(session, translation(parts.slice(0, 2), 80, 0))).toMatchObject({
    t: 'edit-reject',
    reason: 'invalid',
    rev: before.rev,
  });
  expect(session.record).toEqual(before);
  expect(storage.writes).toBe(writes);
  expect(storage.values.has(MEMBER_RECEIPTS_KEY)).toBe(false);
  expect(await historyDo(session, translation(parts.slice(0, 2), 56, 0))).toMatchObject({ t: 'edit-ack' });
  expect(session.record.design.parts.map(({ x }) => x)).toEqual([156, 206, 250]);
  expect(storage.writes).toBe(writes + 1);
  expect((await historyRestart(storage)).record).toEqual(session.record);
});
