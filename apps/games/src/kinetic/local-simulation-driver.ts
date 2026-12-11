import { localRunStatus, type LocalSimulationContext } from './local-simulation-context.ts';
import { restoreLocalSimulation, finishLocalSimulation } from './local-simulation-rollback.ts';
import { showSaveStatus } from './save-status-ui.ts';
import { updateFeedback } from './feedback-ui.ts';
import { slowRunNotice } from './local-run-compatibility.ts';
import { localRunCopy } from './local-run-copy.ts';

export async function persistLocalSimulation(context: LocalSimulationContext) {
  const run = context.run,
    generation = context.generation;
  if (!run || context.busy) return;
  context.busy = true;
  localRunStatus(context, 'saving');
  showSaveStatus(context.state, 'local-saving');
  if (run.phase !== 'running') context.state.sound.sync(context.state.connected, false);
  try {
    const saved = await context.persistence.save(run);
    if (context.generation !== generation || context.run !== run) return;
    context.persisted = saved;
    showSaveStatus(context.state, 'local-saved');
    localRunStatus(context, 'idle');
  } catch (error) {
    await restoreLocalSimulation(context, run, context.persisted, generation, error);
  } finally {
    finishLocalSimulation(context, generation);
  }
}

export function advanceLocalSimulation(context: LocalSimulationContext, now = performance.now(), publish = true) {
  const run = context.run;
  if (!run || context.busy || context.unavailable || run.phase !== 'running') return;
  const elapsed = now - context.previous;
  context.previous = now;
  if (elapsed > 2000) {
    run.pause();
    updateFeedback('notice', localRunCopy().suspended);
  } else run.advance(elapsed);
  if (run.overloaded) updateFeedback('notice', slowRunNotice());
  if (run.phase !== 'running') void persistLocalSimulation(context);
  else {
    if (publish) context.show();
    if (now - context.saved >= 4000) void persistLocalSimulation(context);
  }
}
