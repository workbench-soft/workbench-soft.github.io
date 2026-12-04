import { describe, expect, it } from 'vitest';
import { LIMIT } from '../src/shared/machine.ts';
import { MEMBER_RECEIPTS_KEY } from './machine-edit-receipts.ts';
import { HISTORY_KEY } from './machine-history-record.ts';
import {
  historyDo,
  historyUndo,
  historyRedo,
  historyView,
  historyRestart,
  HISTORY_ACTOR,
} from './machine-history-fixture.ts';
import { translationRoom, richTranslationParts } from './machine-translate-fixture.ts';
import { GROUP_OPERATIONS, groupAction, groupRoom } from './machine-group-fixture.ts';

describe('Authoritative group duplicate and delete', () => {
  it.each(GROUP_OPERATIONS)('commits %s with one revision, receipt and persistent history entry', async (operation) => {
    const { session, storage, edit } = await groupRoom(operation);
    const before = structuredClone(session.record),
      writes = storage.writes;
    expect(await historyDo(session, edit)).toMatchObject({ t: 'edit-ack', rev: before.rev + 1 });
    const after = structuredClone(session.record.design);
    expect(storage.writes).toBe(writes + 1);
    expect(storage.last['room-v1']).toEqual(session.record);
    expect(storage.last[MEMBER_RECEIPTS_KEY]).toEqual([
      expect.objectContaining({ actorId: HISTORY_ACTOR, rev: before.rev + 1 }),
    ]);
    expect(storage.last[HISTORY_KEY]).toMatchObject({
      rev: before.rev + 1,
      entries: [{ operation, undone: false }],
    });
    expect(after.parts).toHaveLength(operation === 'delete-parts' ? 1 : 5);
    expect(after.links).toHaveLength(operation === 'delete-parts' ? 0 : 3);
    const recovered = await historyRestart(storage);
    expect(historyView(recovered)).toMatchObject({
      undoCount: 1,
      redoCount: 0,
      undo: { label: operation === 'delete-parts' ? 'Delete selection' : 'Duplicate selection', canApply: true },
    });
    expect(await historyUndo(recovered)).toMatchObject({ t: 'edit-ack', rev: before.rev + 2 });
    expect(recovered.record.design).toEqual(before.design);
    expect(await historyRedo(recovered)).toMatchObject({ t: 'edit-ack', rev: before.rev + 3 });
    expect(recovered.record.design).toEqual(after);
    expect(historyView(recovered)).toMatchObject({ undoCount: 1, redoCount: 0 });
  });

  it.each(GROUP_OPERATIONS)('keeps maximum-size %s history bounded and reversible', async (operation) => {
    const count = operation === 'delete-parts' ? LIMIT : LIMIT / 2;
    const parts = richTranslationParts(count);
    const { session, storage } = await translationRoom(count, parts, []);
    const before = structuredClone(session.record.design),
      writes = storage.writes;
    expect(await historyDo(session, groupAction(operation, parts))).toMatchObject({ t: 'edit-ack' });
    expect(storage.writes).toBe(writes + 1);
    expect(session.record.design.parts).toHaveLength(operation === 'delete-parts' ? 0 : LIMIT);
    expect(historyView(session).undoCount).toBe(1);
    const recovered = await historyRestart(storage);
    expect(await historyUndo(recovered)).toMatchObject({ t: 'edit-ack' });
    expect(recovered.record.design).toEqual(before);
  });
});
