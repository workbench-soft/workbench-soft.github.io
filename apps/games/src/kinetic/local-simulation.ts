import type { EditorState } from './state.ts';
import type { LocalDraft } from './local-draft-record.ts';
import { RUN_CALLBACK_MS, RUN_FRAME_CALLBACKS } from '../shared/machine-run-timebase.ts';
import { LocalRun } from './local-run.ts';
import { LocalRunPersistence } from './local-run-persistence.ts';
import { captureLocalRun } from './local-run-recovery.ts';
import { showLocalRun } from './local-simulation-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { localRunCompatibility } from './local-run-compatibility.ts';
import { localRunStatus, type LocalSimulationContext } from './local-simulation-context.ts';
import { advanceLocalSimulation } from './local-simulation-driver.ts';
import { dispatchLocalSimulation } from './local-simulation-transaction.ts';
import { registerLocalInspection, refreshLocalInspection } from './inspection-local.ts';
import { restoreRunView } from './view-preferences.ts';
import { onAppBackground } from './app-lifecycle.ts';

export function createLocalSimulation(s: EditorState) {
  let disposed = false;
  let frameCallbacks = 0;
  let timer: ReturnType<typeof setInterval> | undefined;
  const context: LocalSimulationContext = {
    state: s,
    busy: false,
    generation: 0,
    previous: performance.now(),
    saved: performance.now(),
    persistence: new LocalRunPersistence(),
    show,
  };
  const releaseInspection = registerLocalInspection(context);
  function show(committed = false) {
    if (disposed) return;
    if (context.run?.phase === 'running' && document.visibilityState === 'hidden') {
      dispatchLocalSimulation(context, { t: 'pause' });
      return;
    }
    if (context.run) showLocalRun(s, context.run, committed);
    refreshLocalInspection(s, committed);
    if (context.run?.phase === 'running') {
      timer ??= setInterval(
        () => advanceLocalSimulation(context, performance.now(), ++frameCallbacks % RUN_FRAME_CALLBACKS === 0),
        RUN_CALLBACK_MS,
      );
    } else {
      frameCallbacks = 0;
      clearInterval(timer);
      timer = undefined;
    }
  }
  const pause = () => {
    if (context.run?.phase === 'running') dispatchLocalSimulation(context, { t: 'pause' });
  };
  // Hidden tabs, page exit, frozen pages and native app pause all checkpoint a running attempt.
  const releaseLifecycle = onAppBackground(pause);
  return {
    get blocked() {
      return context.busy;
    },
    async reset(draft: LocalDraft) {
      const generation = ++context.generation;
      clearInterval(timer);
      timer = undefined;
      context.busy = true;
      context.unavailable = undefined;
      context.persisted = undefined;
      localRunStatus(context, 'loading');
      const current = new LocalRun(draft);
      context.run = current;
      const blocked = await localRunCompatibility(draft.backup);
      const notice = blocked ?? (await context.persistence.load(current));
      if (context.generation !== generation || disposed) return;
      context.unavailable = blocked;
      context.persisted = await captureLocalRun(current, 0);
      if (context.generation !== generation || disposed) return;
      if (generation === 1 && current.runId && current.phase === 'paused') restoreRunView(s, current.runId);
      if (notice) updateFeedback('notice', notice);
      context.busy = false;
      localRunStatus(context, blocked ? 'unsupported' : 'idle', blocked);
      context.previous = context.saved = performance.now();
      show();
    },
    dispatch: (value: object) => dispatchLocalSimulation(context, value),
    dispose() {
      pause();
      disposed = true;
      releaseInspection();
      clearInterval(timer);
      releaseLifecycle();
    },
  };
}
