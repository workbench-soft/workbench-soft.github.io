import { describe, expect, it } from 'vitest';
import { LocalRun } from './local-run.ts';
import { localRunProject } from './local-run-test-fixture.ts';
import { captureLocalRun, restoreLocalRun } from './local-run-recovery.ts';
import { decodeLocalRun } from './local-run-record.ts';
import { serializeRun } from '../shared/machine-run-lifecycle.ts';
import { decodeCheckpoint } from '../shared/machine-checkpoint.ts';

describe('Versioned local run-control records', () => {
  it('persists Edit speed and its control cursor without inventing a run identity or physics tick', async () => {
    const run = new LocalRun(localRunProject());
    run.setSpeed(0.25);
    const saved = await captureLocalRun(run, 1);
    expect(saved).toMatchObject({
      schemaVersion: 2,
      controlRev: 1,
      timing: { speed: 0.25, elapsedUs: 0, demandUnits: 0 },
    });
    expect(saved.checkpoint).toBeUndefined();
    expect(decodeLocalRun(saved)).toEqual(saved);
    const restored = new LocalRun(run.draft);
    expect(await restoreLocalRun(restored, saved)).toBe(true);
    expect(restored.phase).toBe('edit');
    expect(restored.speed).toBe(0.25);
    expect(restored.controlRev).toBe(1);
    expect(restored.runId).toBeUndefined();
  });
  it('reconstructs speed, fractional scheduling demand, inputs and paused physics exactly', async () => {
    const run = new LocalRun(localRunProject());
    run.setSpeed(0.5);
    run.play();
    run.advance(75);
    run.pause();
    run.step();
    const saved = await captureLocalRun(run, 1),
      restored = new LocalRun(run.draft);
    expect(decodeCheckpoint(saved.checkpoint)).toBeUndefined();
    expect(await restoreLocalRun(restored, saved)).toBe(true);
    expect(restored.timing()).toEqual(run.timing());
    expect(restored.controlRev).toBe(run.controlRev);
    expect(restored.live).toEqual(run.live);
    run.play();
    restored.play();
    run.advance(25);
    restored.advance(25);
    expect(restored.live).toEqual(run.live);
    expect(restored.tick).toBe(run.tick);
  });
  it('reads legacy v1 and rejects contradictory v2 metadata instead of silently dropping it', async () => {
    const run = new LocalRun(localRunProject());
    run.play();
    run.advance(100);
    run.pause();
    const record = {
      schemaVersion: 1 as const,
      design: run.draft.backup.design,
      level: -1,
      rev: run.draft.revision,
      won: false,
    };
    const checkpoint = await serializeRun(record, run);
    const legacy = {
      schemaVersion: 1 as const,
      id: run.draft.id,
      revision: run.draft.revision,
      stamp: 1,
      savedAt: 1,
      won: false,
      checkpoint,
    };
    const restored = new LocalRun(run.draft);
    expect(await restoreLocalRun(restored, decodeLocalRun(legacy))).toBe(true);
    expect(restored.live).toEqual(run.live);
    expect(restored.speed).toBe(1);
    expect(restored.controlRev).toBe(0);
    const saved = await captureLocalRun(run, 2);
    for (const patch of [
      { schemaVersion: 3 },
      { schemaVersion: 1 },
      { won: true },
      { controlRev: 0 },
      { timing: { ...saved.timing, speed: 2 } },
      { checkpoint: undefined },
    ])
      expect(() => decodeLocalRun({ ...saved, ...patch })).toThrow('Invalid local simulation checkpoint');
  });
});
