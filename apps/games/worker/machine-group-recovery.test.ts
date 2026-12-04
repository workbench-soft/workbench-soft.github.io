import { describe, expect, it } from 'vitest';
import { MEMBER_RECEIPTS_KEY } from './machine-edit-receipts.ts';
import { HISTORY_KEY } from './machine-history-record.ts';
import {
  historyEnvelope,
  historyRestart,
  historyView,
  HISTORY_ACTOR,
  HISTORY_PEER,
} from './machine-history-fixture.ts';
import { GROUP_OPERATIONS, groupRoom } from './machine-group-fixture.ts';

describe('Group action commit failure and replay', () => {
  it.each(GROUP_OPERATIONS)('keeps %s unpublished until design, history and receipt all persist', async (operation) => {
    const { session, storage, edit } = await groupRoom(operation);
    const before = structuredClone(session.record),
      live = structuredClone(session.sim.live);
    const history = structuredClone(storage.values.get(HISTORY_KEY));
    const envelope = historyEnvelope(session, edit);
    let release!: () => void, start!: () => void;
    storage.pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const started = new Promise<void>((resolve) => {
      start = resolve;
    });
    storage.started = start;
    storage.fail = true;
    const commit = session.versionedEdit(envelope, HISTORY_ACTOR);
    await started;
    expect(session.record).toEqual(before);
    expect(session.sim.live).toEqual(live);
    expect(historyView(session).undoCount).toBe(0);
    expect(storage.values.has(MEMBER_RECEIPTS_KEY)).toBe(false);
    release();
    await expect(commit).rejects.toThrow('Storage unavailable');
    expect(session.record).toEqual(before);
    expect(session.sim.live).toEqual(live);
    expect(storage.values.get(HISTORY_KEY)).toEqual(history);
    expect(storage.values.has(MEMBER_RECEIPTS_KEY)).toBe(false);
    storage.fail = false;
    expect(await session.versionedEdit(envelope, HISTORY_ACTOR)).toMatchObject({
      t: 'edit-ack',
      rev: before.rev + 1,
    });
    expect(historyView(session).undoCount).toBe(1);
  });

  it.each(GROUP_OPERATIONS)(
    'replays %s once after restart and detects changed content under the same ID',
    async (operation) => {
      const { session, storage, edit } = await groupRoom(operation);
      const envelope = historyEnvelope(session, edit);
      const ack = await session.versionedEdit(envelope, HISTORY_ACTOR);
      expect(ack.t).toBe('edit-ack');
      const before = structuredClone(session.record),
        writes = storage.writes;
      const recovered = await historyRestart(storage);
      recovered.sim.running = true;
      expect(await recovered.versionedEdit(envelope, HISTORY_ACTOR)).toEqual(ack);
      recovered.sim.running = false;
      const changed = structuredClone(envelope);
      changed.edit.bases![0].a += 0.1;
      expect(await recovered.versionedEdit(changed, HISTORY_ACTOR)).toMatchObject({ reason: 'id-reused' });
      expect(await recovered.versionedEdit(envelope, HISTORY_PEER)).toMatchObject({ reason: 'conflict' });
      expect(recovered.record).toEqual(before);
      expect(storage.writes).toBe(writes);
      expect(historyView(recovered).undoCount).toBe(1);
    },
  );
});
