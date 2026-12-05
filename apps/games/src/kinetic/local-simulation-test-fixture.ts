import { vi } from 'vitest';
import type { EditorState } from './state.ts';
import type { LocalSimulationContext } from './local-simulation-context.ts';
import { LocalRun } from './local-run.ts';
import { captureLocalRun } from './local-run-recovery.ts';
import { localRunProject } from './local-run-test-fixture.ts';
import type { RunCommand } from '../shared/machine-run-control-command.ts';

export async function simulationContext(run = new LocalRun(localRunProject())) {
  const context: LocalSimulationContext = {
    state: {
      connected: true,
      sound: { unlock: vi.fn<EditorState['sound']['unlock']>(), sync: vi.fn<EditorState['sound']['sync']>() },
    } as unknown as EditorState,
    run,
    busy: false,
    generation: 1,
    previous: performance.now(),
    saved: performance.now(),
    persisted: await captureLocalRun(run, 0),
    persistence: {
      load: vi.fn<LocalSimulationContext['persistence']['load']>(),
      save: vi.fn<LocalSimulationContext['persistence']['save']>((value) => captureLocalRun(value, 1)),
    },
    show: vi.fn<() => void>(),
  };
  return context;
}
export function localStep(run: LocalRun): RunCommand {
  return {
    t: 'run-command',
    v: 1,
    commandId: crypto.randomUUID(),
    expectedRev: run.draft.revision,
    expectedControlRev: run.controlRev,
    runId: run.runId ?? null,
    op: { t: 'step', expectedTick: run.tick },
  };
}
export function deferred<T>() {
  let resolve!: (value: T) => void, reject!: (error: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
