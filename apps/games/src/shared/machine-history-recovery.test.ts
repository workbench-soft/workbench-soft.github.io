import { describe, expect, it } from 'vitest';
import { HISTORY_KEY } from '../../worker/machine-history-record.ts';
import { MEMBER_RECEIPTS_KEY } from '../../worker/machine-edit-receipts.ts';
import {
  historyRoom,
  historyDo,
  historyUndo,
  historyView,
  historyEnvelope,
  historyRestart,
  HISTORY_ACTOR,
  HISTORY_PEER,
  historyId,
} from '../../worker/machine-history-fixture.ts';

describe('Atomic history persistence and receipt recovery', () => {
  it('publishes neither a history transition nor a design change before durable storage succeeds', async () => {
    const { session, storage } = await historyRoom();
    await historyDo(session, { t: 'delete', id: session.record.design.parts[0].id });
    const before = structuredClone(session.record),
      view = historyView(session);
    const saved = structuredClone(storage.values.get(HISTORY_KEY));
    const envelope = historyEnvelope(session, { t: 'history-undo', id: view.undo!.id });
    const pending = Promise.withResolvers<void>(),
      started = Promise.withResolvers<void>();
    storage.pending = pending.promise;
    storage.started = started.resolve;
    storage.fail = true;
    const commit = session.versionedEdit(envelope, HISTORY_ACTOR);
    await started.promise;
    expect(session.record).toEqual(before);
    expect(historyView(session)).toEqual(view);
    expect(storage.values.get(HISTORY_KEY)).toEqual(saved);
    pending.resolve();
    await expect(commit).rejects.toThrow('Storage unavailable');
    expect(session.record).toEqual(before);
    expect(historyView(session)).toEqual(view);
    storage.fail = false;
    expect(await session.versionedEdit(envelope, HISTORY_ACTOR)).toMatchObject({ t: 'edit-ack' });
    expect(historyView(session)).toMatchObject({ undoCount: 0, redoCount: 1 });
  });

  it('restores both stacks after Worker reconstruction and recovers an exact lost undo receipt', async () => {
    const { session, storage } = await historyRoom();
    await historyDo(session, { t: 'delete', id: session.record.design.parts[0].id });
    const envelope = historyEnvelope(session, { t: 'history-undo', id: historyView(session).undo!.id });
    const ack = await session.versionedEdit(envelope, HISTORY_ACTOR);
    const recovered = await historyRestart(storage),
      before = structuredClone(recovered.record),
      writes = storage.writes;
    expect(historyView(recovered)).toEqual(historyView(session));
    expect(await recovered.versionedEdit(envelope, HISTORY_ACTOR)).toEqual(ack);
    expect(recovered.record).toEqual(before);
    expect(storage.writes).toBe(writes);
    const redo = historyEnvelope(recovered, { t: 'history-redo', id: historyView(recovered).redo!.id });
    expect(await recovered.versionedEdit(redo, HISTORY_ACTOR)).toMatchObject({ t: 'edit-ack' });
    const again = await historyRestart(storage);
    expect(historyView(again)).toEqual(historyView(recovered));
    expect(await historyUndo(again)).toMatchObject({ t: 'edit-ack' });
  });

  // 131 sequential edits to evict 128 receipts: 1338 ms alone, 2749 ms under suite load, over 5 s at worst.
  it('rejects an original command ID still retained in history after its receipt was evicted', async () => {
    const { session, storage } = await historyRoom();
    const original = historyId(1);
    await historyDo(
      session,
      { t: 'put', part: { id: 'retained', kind: 'ball', x: 400, y: 300, a: 0 } },
      HISTORY_ACTOR,
      original,
    );
    for (let n = 2; n <= 131; n++) {
      const base = session.record.design.parts[2];
      await historyDo(session, { t: 'edit', base, part: base }, HISTORY_PEER, historyId(n));
    }
    expect(
      (storage.values.get(MEMBER_RECEIPTS_KEY) as { commandId: string }[]).some((r) => r.commandId === original),
    ).toBe(false);
    const before = structuredClone(session.record),
      writes = storage.writes;
    expect(await historyDo(session, { t: 'delete', id: 'retained' }, HISTORY_ACTOR, original)).toMatchObject({
      reason: 'id-reused',
    });
    expect(session.record).toEqual(before);
    expect(storage.writes).toBe(writes);
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
  }, 20_000);
});
