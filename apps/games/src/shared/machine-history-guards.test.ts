import { describe, expect, it } from 'vitest';
import { parseEditEnvelope, editFingerprint } from './machine-edit-envelope.ts';
import { parsePeerMessage } from '../../worker/machine-peer-message.ts';
import { RoomQueue } from '../../worker/machine-room-queue.ts';
import {
  historyRoom,
  historyDo,
  historyView,
  historyEnvelope,
  HISTORY_ACTOR,
  HISTORY_PEER,
  historyId,
} from '../../worker/machine-history-fixture.ts';

describe('History envelope and author boundaries', () => {
  it('accepts only valid versioned targets and binds direction and target to the fingerprint', async () => {
    const { session } = await historyRoom();
    const undo = historyEnvelope(session, { t: 'history-undo', id: historyId(1) });
    expect(parseEditEnvelope(undo)).toEqual(undo);
    expect(parseEditEnvelope({ ...undo, edit: { t: 'history-redo', id: historyId(1) } })).toBeDefined();
    for (const id of [undefined, '', 'part-id', 1, 'a'.repeat(100)])
      expect(parseEditEnvelope({ ...undo, edit: { t: 'history-undo', id } })).toBeUndefined();
    expect(parsePeerMessage(JSON.stringify(undo.edit))).toBeUndefined();
    expect(parsePeerMessage(JSON.stringify(undo))).toEqual(undo);
    expect(await editFingerprint(undo)).not.toBe(
      await editFingerprint({ ...undo, edit: { t: 'history-redo', id: historyId(1) } }),
    );
    expect(await editFingerprint(undo)).not.toBe(
      await editFingerprint({ ...undo, edit: { t: 'history-undo', id: historyId(2) } }),
    );
  });

  it('rejects other authors, unauthenticated and raw requests without exposing or changing history', async () => {
    const { session, storage } = await historyRoom();
    await historyDo(session, { t: 'delete', id: session.record.design.parts[0].id });
    const envelope = historyEnvelope(session, { t: 'history-undo', id: historyView(session).undo!.id });
    const before = structuredClone(session.record),
      writes = storage.writes;
    for (const actor of [undefined, 'invalid', HISTORY_PEER])
      expect(await session.versionedEdit(envelope, actor)).toMatchObject({ reason: 'invalid' });
    expect(await session.edit(envelope.edit)).toBe(false);
    expect(session.history.view(session.record)).toBeUndefined();
    expect(historyView(session, HISTORY_PEER)).toEqual({ actorId: HISTORY_PEER, undoCount: 0, redoCount: 0 });
    expect(session.record).toEqual(before);
    expect(storage.writes).toBe(writes);
  });

  it('does not redirect a stale head token to a newer own operation, even with a fresh revision', async () => {
    const { session } = await historyRoom();
    await historyDo(session, { t: 'delete', id: session.record.design.parts[0].id });
    const old = historyView(session).undo!.id;
    await historyDo(session, { t: 'delete', id: session.record.design.parts[0].id });
    const before = structuredClone(session.record);
    expect(await historyDo(session, { t: 'history-undo', id: old })).toMatchObject({ reason: 'invalid' });
    expect(session.record).toEqual(before);
  });

  it('serializes competing undo attempts into one transition and one conflict', async () => {
    const { session, storage } = await historyRoom();
    await historyDo(session, { t: 'delete', id: session.record.design.parts[0].id });
    const envelope = historyEnvelope(session, { t: 'history-undo', id: historyView(session).undo!.id });
    const queue = new RoomQueue(),
      writes = storage.writes;
    const results = await Promise.all([
      queue.run(() => session.versionedEdit(envelope, HISTORY_ACTOR)),
      queue.run(() => session.versionedEdit({ ...envelope, commandId: historyId(88) }, HISTORY_ACTOR)),
    ]);
    expect(results[0]).toMatchObject({ t: 'edit-ack', rev: envelope.expectedRev + 1 });
    expect(results[1]).toMatchObject({ reason: 'conflict' });
    expect(storage.writes).toBe(writes + 1);
    expect(historyView(session)).toMatchObject({ undoCount: 0, redoCount: 1 });
  });
});
