import { describe, expect, it } from 'vitest';
import { decodeSavedRun, serializeControlledRun } from './machine-run-checkpoint.ts';
import { decodeCheckpoint } from './machine-checkpoint.ts';
import { serializeRun } from './machine-run-lifecycle.ts';
import { runRoom, runEnvelope, runHooks, RUN_ACTOR, restartRun } from '../../worker/machine-run-control-fixture.ts';
import { CHECKPOINT_KEY } from '../../worker/machine-checkpoint-storage.ts';
import { RUN_CONTROLS_KEY } from '../../worker/machine-run-control-record.ts';

describe('Controlled checkpoint compatibility', () => {
  it('reads a legacy checkpoint at 1× and makes v2 fail closed in the legacy decoder', async () => {
    const { session, storage } = await runRoom();
    await session.runCommand(runEnvelope(session), RUN_ACTOR, runHooks);
    const legacy = await serializeRun(session.record, session.sim.clock);
    expect(decodeSavedRun(legacy)?.schemaVersion).toBe(1);
    storage.values.set(CHECKPOINT_KEY, legacy);
    storage.values.delete(RUN_CONTROLS_KEY);
    const recovered = await restartRun(storage);
    expect(recovered.sim.clock.tick).toBe(1);
    expect(recovered.sim.clock.speed).toBe(1);
    expect(recovered.sim.live).toEqual(session.sim.live);
    const saved = await serializeControlledRun(session.record, session.sim.clock, session.controls.revision);
    expect(decodeCheckpoint(saved)).toBeUndefined();
    expect(decodeSavedRun(saved)).toEqual(saved);
  });
  it('rejects unbounded or contradictory timing metadata and canonicalizes optional fields', async () => {
    const { session } = await runRoom();
    await session.runCommand(runEnvelope(session), RUN_ACTOR, runHooks);
    const saved = await serializeControlledRun(session.record, session.sim.clock, session.controls.revision);
    if (!saved) throw Error('Missing checkpoint');
    for (const timing of [
      { ...saved.timing, speed: 3 },
      { ...saved.timing, elapsedUs: -1 },
      { ...saved.timing, demandUnits: 0 },
      { ...saved.timing, demandUnits: 1e20 },
    ])
      expect(decodeSavedRun({ ...saved, timing })).toBeUndefined();
    for (const patch of [{ schemaVersion: 3 }, { elapsedMs: 1 }, { phase: 'timeout' }, { controlRev: -1 }])
      expect(decodeSavedRun({ ...saved, ...patch })).toBeUndefined();
    expect(decodeSavedRun({ ...saved, ignored: true, timing: { ...saved.timing, ignored: true } })).toEqual(saved);
  });
});
