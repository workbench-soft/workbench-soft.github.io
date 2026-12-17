import { describe, expect, it, vi } from 'vitest';
import { commitLocalSimulation, dispatchLocalSimulation } from './local-simulation-transaction.ts';
import { simulationContext, deferred, localStep } from './local-simulation-test-fixture.ts';
import { captureLocalRun } from './local-run-recovery.ts';
import type { ControlledLocalRun } from './local-run-record.ts';
import { runClient } from './run-control-state.ts';
import { LocalRun } from './local-run.ts';
import { localRunProject } from './local-run-test-fixture.ts';
import { rapierLoaded } from '../shared/spatial/rapier-load.ts';

vi.mock('./save-status-ui.ts', () => ({ showSaveStatus: vi.fn<() => void>() }));
vi.mock('./feedback-ui.ts', () => ({ updateFeedback: vi.fn<() => void>() }));
vi.mock('./run-control-availability.ts', () => ({ updateRunAvailability: vi.fn<() => void>() }));

describe('local simulation commits', () => {
  it('loads Rapier for the first Step in a local spatial project without a renderer', async () => {
    const draft = localRunProject();
    draft.backup.design.space = 'spatial';
    const context = await simulationContext(new LocalRun(draft));
    expect(rapierLoaded()).toBe(false);
    await commitLocalSimulation(context, localStep(context.run!));
    expect(rapierLoaded()).toBe(true);
    expect(context.run).toMatchObject({ tick: 1, phase: 'paused' });
    expect(context.persisted?.checkpoint?.tick).toBe(1);
  });

  it('publishes an exact Step only after its checkpoint commits and blocks overlapping actions', async () => {
    const context = await simulationContext(),
      wait = deferred<ControlledLocalRun>();
    vi.mocked(context.persistence.save).mockReturnValue(wait.promise);
    const before = structuredClone(context.run!.draft);
    const committed = commitLocalSimulation(context, localStep(context.run!));
    await vi.waitFor(() => expect(context.persistence.save).toHaveBeenCalledOnce());
    expect(context.busy).toBe(true);
    expect(context.show).not.toHaveBeenCalled();
    expect(context.run!.tick).toBe(1);
    expect(dispatchLocalSimulation(context, localStep(context.run!))).toBe(true);
    expect(context.persistence.save).toHaveBeenCalledOnce();
    const record = await captureLocalRun(context.run!, 1);
    wait.resolve(record);
    await committed;
    expect(context.persisted).toBe(record);
    expect(context.run!.phase).toBe('paused');
    expect(context.run!.draft).toEqual(before);
    expect(context.show).toHaveBeenCalledOnce();
    expect(context.busy).toBe(false);
    expect(runClient(context.state).status).toBe('idle');
  });
  it('rolls a failed Step back to the earlier pose and blocks further simulation writes', async () => {
    const context = await simulationContext();
    context.run!.step();
    const tick = context.run!.tick,
      live = structuredClone(context.run!.live),
      rev = context.run!.controlRev;
    vi.mocked(context.persistence.save).mockRejectedValue(Error('Disk write aborted'));
    await commitLocalSimulation(context, localStep(context.run!));
    expect(context.run).toMatchObject({ tick, live, controlRev: rev, phase: 'paused' });
    expect(context.unavailable).toBe('Disk write aborted');
    expect(runClient(context.state).status).toBe('error');
    dispatchLocalSimulation(context, localStep(context.run!));
    expect(context.persistence.save).toHaveBeenCalledOnce();
  });
  it('treats a stale action as a rejection, preserves the clock and leaves controls usable', async () => {
    const context = await simulationContext();
    context.run!.play();
    const command = localStep(context.run!);
    context.run!.pause();
    const rev = context.run!.controlRev;
    await commitLocalSimulation(context, command);
    expect(context.persistence.save).not.toHaveBeenCalled();
    expect(context.run).toMatchObject({ tick: 0, controlRev: rev, phase: 'paused' });
    expect(context.unavailable).toBeUndefined();
    expect(runClient(context.state).status).toBe('idle');
    await commitLocalSimulation(context, localStep(context.run!));
    expect(context.run!.tick).toBe(1);
  });
  it('ignores a completed old project save after a new project generation is installed', async () => {
    const context = await simulationContext(),
      wait = deferred<ControlledLocalRun>();
    vi.mocked(context.persistence.save).mockReturnValue(wait.promise);
    const committed = commitLocalSimulation(context, localStep(context.run!));
    await vi.waitFor(() => expect(context.persistence.save).toHaveBeenCalledOnce());
    const record = await captureLocalRun(context.run!, 1),
      next = await simulationContext();
    context.generation++;
    context.run = next.run;
    context.persisted = next.persisted;
    wait.resolve(record);
    await committed;
    expect(context.run).toBe(next.run);
    expect(context.persisted).toBe(next.persisted);
    expect(context.show).not.toHaveBeenCalled();
  });
});
