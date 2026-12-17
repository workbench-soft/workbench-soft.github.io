import { captureLocalRun } from './local-run-recovery.ts';
import type { LocalRunRecord } from './local-run-record.ts';
import { applyLocalSimulationOperation, localSimulationCommand } from './local-simulation-operation.ts';
import { freezeLocalRun, localRunStatus, type LocalSimulationContext } from './local-simulation-context.ts';
import { updateFeedback } from './feedback-ui.ts';
import { showSaveStatus } from './save-status-ui.ts';
import { finishLocalSimulation, restoreLocalSimulation } from './local-simulation-rollback.ts';
import { parseRunCommand } from '../shared/machine-run-control-envelope.ts';
import { runSuccessMessage } from './run-control-feedback.ts';
import { localRunCopy } from './local-run-copy.ts';
import { prepareBrowserSpace } from '../shared/spatial/rapier-compat.ts';

export function dispatchLocalSimulation(context: LocalSimulationContext, value: object) {
  if (!localSimulationCommand(value)) return false;
  if (!context.run || context.busy || context.unavailable) {
    updateFeedback('notice', context.unavailable || localRunCopy().waitSaved);
    return true;
  }
  void commitLocalSimulation(context, value);
  return true;
}

export async function commitLocalSimulation(context: LocalSimulationContext, value: object) {
  const before = context.run!,
    generation = context.generation;
  const wasRunning = before.phase === 'running';
  const play = 't' in value && value.t === 'play';
  const command = parseRunCommand(value);
  let rollback: LocalRunRecord | undefined;
  let storageStarted = false;
  freezeLocalRun(context);
  showSaveStatus(context.state, 'local-saving');
  try {
    rollback = await captureLocalRun(before, 0);
    if (context.generation !== generation) return;
    if (play || command?.op.t === 'step') await prepareBrowserSpace(before.draft.backup.design);
    if (context.generation !== generation) return;
    const next = applyLocalSimulationOperation(before, value);
    context.run = next;
    storageStarted = true;
    const saved = await context.persistence.save(next);
    if (context.generation !== generation || context.run !== next) return;
    context.persisted = saved;
    showSaveStatus(context.state, 'local-saved');
    localRunStatus(context, 'idle');
    if (command) updateFeedback('notice', runSuccessMessage(command.op, next.tick));
    if (play) context.state.sound.unlock();
  } catch (error) {
    if (context.generation !== generation) return;
    await restoreLocalSimulation(context, before, rollback, generation, error, storageStarted, wasRunning);
  } finally {
    finishLocalSimulation(context, generation);
  }
}
