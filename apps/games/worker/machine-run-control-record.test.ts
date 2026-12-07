import { describe, expect, it } from 'vitest';
import { runRoom, runEnvelope, runHooks, RUN_ACTOR, restartRun } from './machine-run-control-fixture.ts';
import { decodeRunControls, RUN_CONTROLS_KEY } from './machine-run-control-record.ts';
import { roomWrites } from './machine-room-storage.ts';

describe('Stored run-control invariants', () => {
  it('requires canonical bounded identities and monotonic retained receipts', async () => {
    const { session, storage } = await runRoom();
    for (let i = 0; i < 2; i++) await session.runCommand(runEnvelope(session), RUN_ACTOR, runHooks);
    const saved = decodeRunControls(storage.values.get(RUN_CONTROLS_KEY))!;
    expect(saved.receipts).toHaveLength(2);
    for (const patch of [
      { schemaVersion: 2 },
      { speed: 9 },
      { controlRev: 1 },
      { blueprintHash: 'bad' },
      { receipts: saved.receipts.toReversed() },
      { receipts: [saved.receipts[0], saved.receipts[0]] },
      { receipts: [{ ...saved.receipts[0], actorId: 'socket' }] },
      { receipts: [{ ...saved.receipts[0], runId: undefined }] },
    ])
      expect(decodeRunControls({ ...saved, ...patch })).toBeUndefined();
    expect(decodeRunControls({ ...saved, ignored: true })).toEqual(saved);
  });
  it('detects same-revision legacy blueprint drift before a stale Edit-phase Step can start it', async () => {
    const { session, storage } = await runRoom();
    const stale = runEnvelope(session),
      changed = structuredClone(session.record);
    changed.design.parts[0].x++;
    for (const [key, value] of Object.entries(roomWrites(changed))) storage.values.set(key, value);
    const recovered = await restartRun(storage);
    expect(recovered.controls.available).toBe(false);
    expect(await recovered.runCommand(stale, RUN_ACTOR, runHooks)).toMatchObject({ reason: 'unavailable' });
    expect(recovered.sim.clock.tick).toBe(0);
  });
});
