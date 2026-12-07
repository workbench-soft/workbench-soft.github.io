import { describe, expect, it } from 'vitest';
import { LocalRun } from './local-run.ts';
import { captureLocalRun, restoreLocalRun } from './local-run-recovery.ts';
import { decodeLocalRun } from './local-run-record.ts';
import { activeSignals } from '../shared/machine-signals.ts';
import { localRunProject as project } from './local-run-test-fixture.ts';

describe('local practice uses the shared physics engine', () => {
  it('reconstructs physics and manual input, preserving the design and active budget', async () => {
    const draft = project();
    const original = structuredClone(draft);
    const run = new LocalRun(draft);
    run.play();
    for (let i = 0; i < 10; i++) run.advance(100);
    expect(run.switch({ t: 'run-switch', id: 'switch', on: true, runId: run.runId, switchRevision: 0 })).toBe(true);
    for (let i = 0; i < 10; i++) run.advance(100);
    run.pause();
    const saved = await captureLocalRun(run, 1);
    expect(decodeLocalRun(saved)).toEqual(saved);
    const restored = new LocalRun(draft);
    expect(await restoreLocalRun(restored, saved)).toBe(true);
    expect(restored.phase).toBe('paused');
    expect(restored.elapsedMs).toBe(2000);
    expect(restored.live).toEqual(run.live);
    expect(activeSignals(restored.live)).toEqual(activeSignals(run.live));
    run.play();
    restored.play();
    run.advance(100);
    restored.advance(100);
    expect(restored.live).toEqual(run.live);
    expect(draft).toEqual(original);
  });

  it('rejects stale inputs and checkpoints for changed designs or project revisions', async () => {
    const run = new LocalRun(project());
    run.play();
    run.advance(100);
    expect(run.switch({ t: 'run-switch', id: 'switch', on: true, runId: 'stale', switchRevision: 0 })).toBe(false);
    const saved = await captureLocalRun(run, 1);
    const newer = structuredClone(run.draft);
    newer.revision++;
    expect(await restoreLocalRun(new LocalRun(newer), saved)).toBe(false);
    const changed = structuredClone(run.draft);
    changed.backup.design.parts[0].x++;
    expect(await restoreLocalRun(new LocalRun(changed), saved)).toBe(false);
    expect(() => decodeLocalRun({ ...saved, checkpoint: { ...saved.checkpoint, engine: 'old' } })).toThrow(
      'Invalid local simulation checkpoint',
    );
    expect(run.tick).toBe(6);
  });

  it('enforces the active budget and restores timeout without starting physics', async () => {
    const run = new LocalRun(project());
    for (let i = 0; i < 900; i++) {
      run.play();
      run.advance(200);
    }
    expect(run.phase).toBe('timeout');
    expect(run.play()).toBe(false);
    const saved = await captureLocalRun(run, 1);
    const restored = new LocalRun(run.draft);
    expect(await restoreLocalRun(restored, saved)).toBe(true);
    expect(restored.phase).toBe('timeout');
    expect(restored.elapsedMs).toBe(120000);
    restored.advance(100);
    expect(restored.tick).toBe(run.tick);
  });
  it('pauses sustained overload without rewinding active time or discarding owed ticks', () => {
    const run = new LocalRun(project());
    run.play();
    let callbacks = 0;
    while (run.phase === 'running' && callbacks < 100) {
      callbacks++;
      run.advance(200);
    }
    expect(run.phase).toBe('paused');
    expect(run.overloaded).toBe(true);
    expect(run.elapsedMs).toBe(callbacks * 200);
    expect(run.pendingSteps).toBeGreaterThanOrEqual(60);
    const tick = run.tick,
      timing = run.timing();
    run.play();
    run.advance(0);
    expect(run.tick).toBe(tick + 8);
    expect(run.timing()).toEqual(timing);
  });
});
