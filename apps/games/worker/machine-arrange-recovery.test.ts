import { describe, expect, it } from 'vitest';
import { arrange, arrangementParts } from '../src/shared/machine-arrange-fixture.ts';
import {
  historyRoom,
  historyEnvelope,
  historyRestart,
  historyView,
  HISTORY_ACTOR,
  HISTORY_PEER,
} from './machine-history-fixture.ts';
import { HISTORY_KEY } from './machine-history-record.ts';
import { MEMBER_RECEIPTS_KEY } from './machine-edit-receipts.ts';

describe('Arrangement persistence and immutable replay', () => {
  it('does not publish any arrangement or history until the single transaction succeeds', async () => {
    const { session, storage } = await historyRoom({ parts: arrangementParts(), links: [] });
    const envelope = historyEnvelope(session, arrange(session.record.design.parts, { t: 'rotate', angle: 0.7 }));
    const before = structuredClone(session.record),
      live = structuredClone(session.sim.live),
      stored = structuredClone(storage.values.get(HISTORY_KEY));
    let release!: () => void, began!: () => void;
    storage.pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    const started = new Promise<void>((resolve) => {
      began = resolve;
    });
    storage.started = began;
    storage.fail = true;
    const commit = session.versionedEdit(envelope, HISTORY_ACTOR);
    await started;
    expect(session.record).toEqual(before);
    expect(session.sim.live).toEqual(live);
    expect(historyView(session).undoCount).toBe(0);
    release();
    await expect(commit).rejects.toThrow('Storage unavailable');
    expect(storage.values.get(HISTORY_KEY)).toEqual(stored);
    expect(storage.values.has(MEMBER_RECEIPTS_KEY)).toBe(false);
    expect(session.record).toEqual(before);
    storage.fail = false;
    expect(await session.versionedEdit(envelope, HISTORY_ACTOR)).toMatchObject({ t: 'edit-ack' });
  });
  it('replays once after restart before phase checks, and refuses changed content or another author', async () => {
    const { session, storage } = await historyRoom({ parts: arrangementParts(), links: [] });
    const envelope = historyEnvelope(session, arrange(session.record.design.parts, { t: 'distribute', axis: 'x' }));
    const ack = await session.versionedEdit(envelope, HISTORY_ACTOR),
      before = structuredClone(session.record),
      writes = storage.writes;
    expect(ack.t).toBe('edit-ack');
    const recovered = await historyRestart(storage);
    recovered.sim.running = true;
    expect(await recovered.versionedEdit(envelope, HISTORY_ACTOR)).toEqual(ack);
    recovered.sim.running = false;
    expect(
      await recovered.versionedEdit(
        { ...envelope, edit: { ...envelope.edit, operation: { t: 'rotate', angle: 1 } } },
        HISTORY_ACTOR,
      ),
    ).toMatchObject({ reason: 'id-reused' });
    expect(await recovered.versionedEdit(envelope, HISTORY_PEER)).toMatchObject({ reason: 'conflict' });
    expect(recovered.record).toEqual(before);
    expect(storage.writes).toBe(writes);
  });
});
