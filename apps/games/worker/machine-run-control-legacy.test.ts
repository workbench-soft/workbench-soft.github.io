import { describe, expect, it } from 'vitest';
import { advanceRun, serializeRun } from '../src/shared/machine-run-lifecycle.ts';
import { runRoom, runEnvelope, runHooks, RUN_ACTOR, restartRun } from './machine-run-control-fixture.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';
import { RUN_CONTROLS_KEY } from './machine-run-control-record.ts';

describe('Run-control checkpoint upgrades and downgrades', () => {
  it('reads a genuine v1 run before any new control and writes v2 on its first accepted change', async () => {
    const { session, storage } = await runRoom();
    session.sim.clock.manualStep();
    advanceRun(session.sim.live, session.record.design, session.record.level);
    storage.values.set(CHECKPOINT_KEY, await serializeRun(session.record, session.sim.clock));
    storage.values.delete(RUN_CONTROLS_KEY);
    const restored = await restartRun(storage);
    expect(restored.controls.available).toBe(true);
    expect(restored.controls.revision).toBe(0);
    expect(restored.sim.clock.tick).toBe(1);
    expect(restored.sim.live).toEqual(session.sim.live);
    expect(
      await restored.runCommand(runEnvelope(restored, { t: 'speed', speed: 0.5 }), RUN_ACTOR, runHooks),
    ).toMatchObject({ t: 'run-ack', controlRev: 1 });
    expect(storage.values.get(CHECKPOINT_KEY)).toMatchObject({ schemaVersion: 2, timing: { speed: 0.5 } });
  });
  it('requires Reset after a legacy checkpoint overwrites a newer control epoch while retaining old receipts', async () => {
    const { session, storage } = await runRoom();
    await session.runCommand(runEnvelope(session, { t: 'speed', speed: 2 }), RUN_ACTOR, runHooks);
    const command = runEnvelope(session),
      ack = await session.runCommand(command, RUN_ACTOR, runHooks);
    storage.values.set(CHECKPOINT_KEY, await serializeRun(session.record, session.sim.clock));
    const restored = await restartRun(storage);
    expect(restored.controls.available).toBe(false);
    expect(restored.sim.clock.runId).toBeUndefined();
    expect(restored.sim.recoveryNotice).toContain('could not be restored');
    expect(await restored.runCommand(command, RUN_ACTOR, runHooks)).toEqual(ack);
    expect(await restored.runCommand(runEnvelope(restored), RUN_ACTOR, runHooks)).toMatchObject({
      reason: 'unavailable',
    });
    await restored.transport({ t: 'reset' }, runHooks);
    expect(restored.controls.available).toBe(true);
    expect(restored.sim.clock.speed).toBe(1);
  });
});
