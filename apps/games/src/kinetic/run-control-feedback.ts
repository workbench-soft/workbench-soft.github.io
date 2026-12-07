import type { DurableOperation } from './run-outbox-command.ts';

export function runSuccessMessage(operation: DurableOperation, tick: number) {
  if (operation.t === 'play') return 'Run action confirmed.';
  if (operation.t === 'pause') return 'Pause saved.';
  if (operation.t === 'reset') return 'Simulation reset. Blueprint retained.';
  if (operation.t === 'level') return 'Mission changed and saved.';
  return operation.t === 'step' ? `Advanced one step to tick ${tick}.` : `Simulation speed set to ${operation.speed}×.`;
}
