import type { EditorState } from './state.ts';
import type { LocalRun } from './local-run.ts';
import type { LocalRunPersistence } from './local-run-persistence.ts';
import type { ControlledLocalRun } from './local-run-record.ts';
import { runClient, type RunStatus } from './run-control-state.ts';
import { updateRunAvailability } from './run-control-availability.ts';

export type LocalSimulationContext = {
  state: EditorState;
  run?: LocalRun;
  unavailable?: string;
  busy: boolean;
  generation: number;
  previous: number;
  saved: number;
  persisted?: ControlledLocalRun;
  persistence: Pick<LocalRunPersistence, 'load' | 'save'>;
  show: (committed?: boolean) => void;
};
export function localRunStatus(context: LocalSimulationContext, status: RunStatus, message?: string) {
  const state = runClient(context.state);
  state.status = status;
  state.message = message;
  state.restriction = status === 'unsupported' ? message : undefined;
  updateRunAvailability(context.state);
}
export function freezeLocalRun(context: LocalSimulationContext) {
  const now = performance.now();
  const elapsed = now - context.previous;
  if (context.run?.phase === 'running' && elapsed <= 2000) context.run.accrue(elapsed);
  context.previous = now;
  context.busy = true;
  localRunStatus(context, 'saving');
}
