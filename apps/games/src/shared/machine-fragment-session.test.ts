import { describe, expect, it } from 'vitest';
import { HISTORY_KEY } from '../../worker/machine-history-record.ts';
import { MEMBER_RECEIPTS_KEY } from '../../worker/machine-edit-receipts.ts';
import {
  historyRoom,
  historyDo,
  historyUndo,
  historyRedo,
  historyRestart,
  historyView,
  historyEnvelope,
  HISTORY_ACTOR,
} from '../../worker/machine-history-fixture.ts';
import { fragmentDesign, fragmentInsert } from './machine-fragment-fixture.ts';

describe('Durable atomic fragment transactions', () => {
  it.each(['delete-parts', 'insert-fragment'] as const)(
    'commits %s once and persists its entire inverse across Worker reconstruction',
    async (operation) => {
      const { session, storage } = await historyRoom(fragmentDesign());
      const before = structuredClone(session.record.design),
        rev = session.record.rev,
        writes = storage.writes;
      const command =
        operation === 'delete-parts' ? { t: operation, bases: before.parts.slice(0, 6) } : fragmentInsert();
      expect(await historyDo(session, command)).toMatchObject({ t: 'edit-ack', rev: rev + 1 });
      const after = structuredClone(session.record.design);
      expect(after).not.toStrictEqual(before);
      expect(storage.writes).toBe(writes + 1);
      expect(storage.last['room-v1']).toEqual(session.record);
      expect(storage.last[HISTORY_KEY]).toMatchObject({ rev: rev + 1, entries: [{ operation }] });
      expect(storage.last[MEMBER_RECEIPTS_KEY]).toHaveLength(1);
      const recovered = await historyRestart(storage);
      expect(historyView(recovered)).toMatchObject({ undoCount: 1, undo: { canApply: true } });
      expect(await historyUndo(recovered)).toMatchObject({ t: 'edit-ack', rev: rev + 2 });
      expect(recovered.record.design).toStrictEqual(before);
      const undone = await historyRestart(storage);
      expect(await historyRedo(undone)).toMatchObject({ t: 'edit-ack', rev: rev + 3 });
      expect(undone.record.design).toStrictEqual(after);
    },
  );

  it('retains original generated IDs and returns the same receipt after a lost ACK and Worker restart', async () => {
    const { session, storage } = await historyRoom(fragmentDesign());
    const envelope = historyEnvelope(session, fragmentInsert());
    const receipt = await session.versionedEdit(envelope, HISTORY_ACTOR);
    const recovered = await historyRestart(storage),
      before = structuredClone(recovered.record),
      writes = storage.writes;
    expect(await recovered.versionedEdit(envelope, HISTORY_ACTOR)).toEqual(receipt);
    expect(recovered.record).toStrictEqual(before);
    expect(storage.writes).toBe(writes);
    expect(historyView(recovered).undoCount).toBe(1);
  });

  it.each(['delete-parts', 'insert-fragment'] as const)(
    'publishes no partial %s or history while atomic storage fails',
    async (operation) => {
      const { session, storage } = await historyRoom(fragmentDesign());
      const before = structuredClone(session.record),
        view = historyView(session);
      const command =
        operation === 'delete-parts' ? { t: operation, bases: before.design.parts.slice(0, 6) } : fragmentInsert();
      const envelope = historyEnvelope(session, command),
        pending = Promise.withResolvers<void>(),
        started = Promise.withResolvers<void>();
      storage.pending = pending.promise;
      storage.started = started.resolve;
      storage.fail = true;
      const commit = session.versionedEdit(envelope, HISTORY_ACTOR);
      await started.promise;
      expect(session.record).toStrictEqual(before);
      expect(historyView(session)).toEqual(view);
      pending.resolve();
      await expect(commit).rejects.toThrow('Storage unavailable');
      expect(session.record).toStrictEqual(before);
      expect(historyView(session)).toEqual(view);
      storage.fail = false;
      expect(await session.versionedEdit(envelope, HISTORY_ACTOR)).toMatchObject({ t: 'edit-ack' });
      expect(historyView(session).undoCount).toBe(1);
    },
  );
});
