import { describe, expect, it } from 'vitest';
import {
  historyRoom,
  historyDo,
  historyUndo,
  historyRedo,
  historyView,
  HISTORY_ACTOR,
  HISTORY_PEER,
} from '../../worker/machine-history-fixture.ts';

describe('History author isolation', () => {
  it('preserves an unrelated peer edit and later lets that peer undo independently', async () => {
    const { session } = await historyRoom();
    const before = structuredClone(session.record.design),
      [a, , b] = before.parts;
    await historyDo(session, { t: 'edit', base: a, part: { ...a, x: a.x + 10 } });
    await historyDo(session, { t: 'edit', base: b, part: { ...b, y: b.y + 20 } }, HISTORY_PEER);
    expect(historyView(session).undo?.canApply).toBe(true);
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
    expect(session.record.design.parts).toEqual(
      before.parts.map((part) => (part.id === b.id ? { ...part, y: part.y + 20 } : part)),
    );
    expect(await historyUndo(session, HISTORY_PEER)).toMatchObject({ t: 'edit-ack' });
    expect(session.record.design).toEqual(before);
    expect(historyView(session).actorId).toBe(HISTORY_ACTOR);
    expect(historyView(session, HISTORY_PEER).actorId).toBe(HISTORY_PEER);
  });

  it('permanently blocks overlap even when a peer restores the identical pose (ABA)', async () => {
    const { session, storage } = await historyRoom();
    const original = session.record.design.parts[0];
    await historyDo(session, { t: 'edit', base: original, part: { ...original, x: original.x + 10 } });
    const authored = structuredClone(session.record.design.parts[0]);
    await historyDo(session, { t: 'edit', base: authored, part: { ...authored, y: authored.y + 5 } }, HISTORY_PEER);
    await historyDo(session, { t: 'edit', base: session.record.design.parts[0], part: authored }, HISTORY_PEER);
    const before = structuredClone(session.record),
      writes = storage.writes;
    expect(historyView(session).undo).toMatchObject({ canApply: false, reason: 'changed' });
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-reject', reason: 'invalid' });
    expect(session.record).toEqual(before);
    expect(storage.writes).toBe(writes);
  });

  it('guards a removed connection endpoint and treats raw legacy mutations as foreign', async () => {
    const { session } = await historyRoom();
    const [a, b] = session.record.design.parts;
    await historyDo(session, { t: 'delete', id: a.id });
    await session.edit({ t: 'edit', part: { ...b, x: b.x + 1 } });
    expect(historyView(session)).toMatchObject({ undoCount: 1, undo: { canApply: false, reason: 'changed' } });
    expect(await historyUndo(session)).toMatchObject({ reason: 'invalid' });
    expect(historyView(session, HISTORY_PEER).undoCount).toBe(0);
  });

  it('clears only the author redo branch and does not create history for a no-effect edit', async () => {
    const { session } = await historyRoom();
    for (const [index, actor] of [
      [0, HISTORY_ACTOR],
      [2, HISTORY_PEER],
    ] as const) {
      const base = session.record.design.parts[index];
      await historyDo(session, { t: 'edit', base, part: { ...base, y: base.y + 1 } }, actor);
      await historyUndo(session, actor);
    }
    const base = session.record.design.parts[0];
    await historyDo(session, { t: 'edit', base, part: base });
    expect(historyView(session)).toMatchObject({ undoCount: 0, redoCount: 1 });
    await historyDo(session, { t: 'edit', base, part: { ...base, y: base.y + 8 } });
    expect(historyView(session)).toMatchObject({ undoCount: 1, redoCount: 0 });
    expect(historyView(session, HISTORY_PEER).redo?.canApply).toBe(true);
    expect(await historyRedo(session, HISTORY_PEER)).toMatchObject({ t: 'edit-ack' });
  });
});
