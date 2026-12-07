import { describe, expect, it, vi } from 'vitest';
import { simulationContext, deferred } from './local-simulation-test-fixture.ts';
import { advanceLocalSimulation, persistLocalSimulation } from './local-simulation-driver.ts';
import { captureLocalRun } from './local-run-recovery.ts';
import type { ControlledLocalRun } from './local-run-record.ts';
import { RUN_FRAME_CALLBACKS } from '../shared/machine-run-timebase.ts';
import { LocalRun } from './local-run.ts';
import { recoveryFixtures } from './local-draft-test-fixtures.ts';
import { runClient } from './run-control-state.ts';

vi.mock('./save-status-ui.ts', () => ({ showSaveStatus: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./run-control-availability.ts', () => ({ updateRunAvailability: vi.fn<() => void>() }));

describe('local simulation scheduling and terminal durability', () => {
  it('does not advance while saving and retains fractional demand across a checkpoint', async () => {
    const context = await simulationContext(),
      wait = deferred<ControlledLocalRun>();
    context.run!.play();
    context.run!.advance(1000 / 120);
    const timing = context.run!.timing();
    vi.mocked(context.persistence.save).mockReturnValue(wait.promise);
    const saved = persistLocalSimulation(context);
    advanceLocalSimulation(context, context.previous + 1000);
    expect(context.run!.tick).toBe(0);
    expect(context.run!.timing()).toEqual(timing);
    wait.resolve(await captureLocalRun(context.run!, 1));
    await saved;
    context.run!.advance(1000 / 120);
    expect(context.run!.tick).toBe(0); // Rounded microseconds retain the remaining fractional demand.
    context.run!.advance(0.001);
    expect(context.run!.tick).toBe(1);
  });
  it('keeps up at double speed without doubling editor publication work', async () => {
    const context = await simulationContext();
    const run = context.run!;
    run.setSpeed(2);
    run.play();
    context.saved = context.previous;
    for (let i = 1; i <= 30; i++)
      advanceLocalSimulation(context, context.previous + 40, i % RUN_FRAME_CALLBACKS === 0);
    expect(run.elapsedMs).toBe(1200);
    expect(run.tick).toBe(144);
    expect(run.pendingSteps).toBe(0);
    expect(run.phase).toBe('running');
    expect(context.show).toHaveBeenCalledTimes(15);
  });

  it('pauses a suspended tab without charging hidden wall time or advancing a catch-up burst', async () => {
    const context = await simulationContext();
    context.run!.play();
    advanceLocalSimulation(context, context.previous + 10000);
    await vi.waitFor(() => expect(context.busy).toBe(false));
    expect(context.run).toMatchObject({ phase: 'paused', tick: 0, elapsedMs: 0 });
    expect(context.persisted?.checkpoint?.tick).toBe(0);
  });
  it('does not publish an automatic victory until saved and restores the durable recipe on failure', async () => {
    const run = new LocalRun(recoveryFixtures()[10]);
    run.play();
    const context = await simulationContext(run),
      wait = deferred<ControlledLocalRun>();
    const original = structuredClone(run.draft);
    vi.mocked(context.persistence.save).mockReturnValue(wait.promise);
    for (let i = 0; i < 1800 && run.phase === 'running'; i++) run.advance(1000 / 15);
    expect(run.phase).toBe('victory');
    const saved = persistLocalSimulation(context);
    expect(context.show).not.toHaveBeenCalled();
    wait.reject(Error('Checkpoint aborted'));
    await saved;
    expect(context.run).toMatchObject({ tick: 0, phase: 'paused', draft: original });
    expect(runClient(context.state).status).toBe('error');
    expect(context.show).toHaveBeenCalledOnce();
  });
});
