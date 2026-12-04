import type { RunOperation } from '../shared/machine-run-control-command.ts';

export function runSuccessMessage(operation: RunOperation, tick: number) {
  return operation.t === 'step' ? `Advanced one step to tick ${tick}.` : `Simulation speed set to ${operation.speed}×.`;
}
