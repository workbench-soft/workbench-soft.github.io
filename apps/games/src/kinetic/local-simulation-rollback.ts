import { LocalRun } from './local-run.ts';
import { restoreLocalRun } from './local-run-recovery.ts';
import type { LocalRunRecord } from './local-run-record.ts';
import { localRunStatus, type LocalSimulationContext } from './local-simulation-context.ts';
import { showSaveStatus } from './save-status-ui.ts';
import { updateFeedback } from './feedback-ui.ts';
import { localRunCopy } from './local-run-copy.ts';

export async function restoreLocalSimulation(
  context: LocalSimulationContext,
  before: LocalRun,
  record: LocalRunRecord | undefined,
  generation: number,
  error: unknown,
  storageFailed = true,
  wasRunning = false,
) {
  const restored = new LocalRun(before.draft);
  const recovered = !!record && (await restoreLocalRun(restored, record));
  if (context.generation !== generation) return;
  if (!storageFailed && recovered && wasRunning && restored.phase === 'paused') restored.phase = 'running';
  context.run = restored;
  const message = error instanceof Error ? error.message : localRunCopy().notSaved;
  if (storageFailed) context.unavailable = message;
  showSaveStatus(context.state, storageFailed ? 'local-run-error' : 'local-saved');
  localRunStatus(context, storageFailed ? 'error' : 'idle', message);
  updateFeedback(
    'notice',
    message +
      (storageFailed
        ? ' Your earlier run is restored; your blueprint is intact.'
        : ' Review the current run and try again.'),
  );
}

export function finishLocalSimulation(context: LocalSimulationContext, generation: number) {
  if (context.generation !== generation) return;
  context.busy = false;
  context.previous = context.saved = performance.now();
  context.show(true);
}
