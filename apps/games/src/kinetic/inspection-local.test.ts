import { afterEach, describe, expect, it, vi } from 'vitest';
import { simulationContext } from './local-simulation-test-fixture.ts';
import { captureLocalRun } from './local-run-recovery.ts';
import { captureLocalReplay, registerLocalInspection, refreshLocalInspection } from './inspection-local.ts';
import { inspectionState } from './inspection-state.ts';
import { runClient } from './run-control-state.ts';
import type { LocalSimulationContext } from './local-simulation-context.ts';

vi.mock('./run-control-availability.ts', () => ({ updateRunAvailability: vi.fn<() => void>() }));
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
function observed(context: LocalSimulationContext) {
  const run = context.run!;
  runClient(context.state).view = {
    runId: run.runId,
    controlRev: run.controlRev,
    tick: run.tick,
    phase: run.phase,
    speed: run.speed,
    elapsedMs: run.elapsedMs,
  };
  refreshLocalInspection(context.state, true);
}
describe('Committed local inspection and replay', () => {
  it('captures the persisted recipe without changing the draft, simulation or progress', async () => {
    const context = await simulationContext(),
      run = context.run!;
    run.step();
    context.persisted = await captureLocalRun(run, 1);
    const unregister = registerLocalInspection(context);
    const before = structuredClone({ draft: run.draft, live: run.live, persisted: context.persisted });
    const replay = await captureLocalReplay(context.state);
    expect(replay.checkpoint).toEqual(context.persisted.checkpoint);
    expect(replay.blueprint.design).toEqual(run.draft.backup.design);
    expect({ draft: run.draft, live: run.live, persisted: context.persisted }).toEqual(before);
    expect(context.persistence.save).not.toHaveBeenCalled();
    context.busy = true;
    await expect(captureLocalReplay(context.state)).rejects.toThrow('finish saving');
    context.busy = false;
    const pending = captureLocalReplay(context.state);
    context.generation++;
    await expect(pending).rejects.toThrow('simulation changed');
    unregister();
  });
  it('never captures an unsaved, running or failed local session', async () => {
    const context = await simulationContext();
    const unregister = registerLocalInspection(context);
    await expect(captureLocalReplay(context.state)).rejects.toThrow('Run or Step');
    context.run!.play();
    await expect(captureLocalReplay(context.state)).rejects.toThrow('Pause');
    context.run!.pause();
    context.unavailable = 'Storage aborted';
    await expect(captureLocalReplay(context.state)).rejects.toThrow('finish saving');
    unregister();
  });
  it('coalesces rapid committed steps at four updates per second without reading later unsaved physics', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(1000);
    vi.stubGlobal('document', { visibilityState: 'visible' });
    const context = await simulationContext(),
      s = context.state;
    s.selected = 'ball';
    s.invalidate = vi.fn<() => void>();
    const unregister = registerLocalInspection(context),
      state = inspectionState(s);
    Object.assign(state, { enabled: true, requestId: crypto.randomUUID(), partId: 'ball' });
    context.run!.step();
    observed(context);
    expect(state.frame?.runControl.tick).toBe(1);
    for (let i = 0; i < 8; i++) {
      context.run!.step();
      observed(context);
    }
    expect(s.invalidate).toHaveBeenCalledOnce();
    const committed = context.run!.tick;
    context.busy = true;
    context.run!.step();
    refreshLocalInspection(s, true);
    await vi.advanceTimersByTimeAsync(250);
    expect(state.frame?.runControl.tick).toBe(committed);
    expect(s.invalidate).toHaveBeenCalledTimes(2);
    context.busy = false;
    observed(context);
    unregister();
    await vi.advanceTimersByTimeAsync(250);
    expect(s.invalidate).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  });
});
