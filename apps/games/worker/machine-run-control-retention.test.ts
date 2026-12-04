import { describe, expect, it } from 'vitest';
import { runRoom, runEnvelope, runHooks, RUN_ACTOR, restartRun } from './machine-run-control-fixture.ts';
import { RUN_CONTROLS_KEY, RUN_RECEIPT_LIMIT } from './machine-run-control-record.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';

describe('Run-control retention and corrupt metadata', () => {
  it('bounds receipts and refuses an expired exact replay rather than executing another operation', async () => {
    const { session, storage } = await runRoom();
    const first = runEnvelope(session, { t: 'speed', speed: 2 });
    await session.runCommand(first, RUN_ACTOR, runHooks);
    for (let i = 0; i < RUN_RECEIPT_LIMIT; i++)
      await session.runCommand(runEnvelope(session, { t: 'speed', speed: i % 2 ? 2 : 1 }), RUN_ACTOR, runHooks);
    const retained = storage.values.get(RUN_CONTROLS_KEY) as { receipts: unknown[] };
    expect(retained.receipts).toHaveLength(RUN_RECEIPT_LIMIT);
    expect(new TextEncoder().encode(JSON.stringify(retained)).byteLength).toBeLessThan(64 * 1024);
    const recovered = await restartRun(storage),
      writes = storage.writes;
    expect(await recovered.runCommand(first, RUN_ACTOR, runHooks)).toMatchObject({ reason: 'conflict' });
    expect(storage.writes).toBe(writes);
  });
  it('fails closed for lost control metadata and uses Reset to repair with a new design revision', async () => {
    const { session, storage } = await runRoom();
    await session.runCommand(runEnvelope(session), RUN_ACTOR, runHooks);
    const stale = runEnvelope(session);
    storage.values.delete(RUN_CONTROLS_KEY);
    const recovered = await restartRun(storage);
    expect(recovered.controls.available).toBe(false);
    expect(await recovered.runCommand(stale, RUN_ACTOR, runHooks)).toMatchObject({ reason: 'unavailable' });
    expect(storage.values.get(CHECKPOINT_KEY)).toMatchObject({ schemaVersion: 2 });
    await recovered.transport({ t: 'reset' }, runHooks);
    expect(recovered.controls.available).toBe(true);
    expect(await recovered.runCommand(stale, RUN_ACTOR, runHooks)).toMatchObject({ reason: 'conflict' });
    expect(await recovered.runCommand(runEnvelope(recovered), RUN_ACTOR, runHooks)).toMatchObject({ t: 'run-ack' });
  });
});
