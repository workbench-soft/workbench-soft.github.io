import type { RunStatus } from './run-control-state.ts';
import type { RunFlight, RunReceipt } from './run-outbox-flight.ts';
import type { RunOperation } from '../shared/machine-run-control-command.ts';
import { runSuccessMessage } from './run-control-feedback.ts';

export function runOutboxStatus(
  ready: boolean,
  busy: boolean,
  failed: boolean,
  online: boolean,
  flight: RunFlight,
): RunStatus {
  if (failed) return 'error';
  if (!ready) return 'loading';
  if (busy) return 'saving';
  if (!online) return 'offline';
  if (flight.pending) return 'pending';
  return flight.snapshot?.capabilities.length ? 'idle' : 'unsupported';
}
export function runResultMessage(receipt: RunReceipt, operation: RunOperation) {
  if (receipt.t !== 'run-reject') return runSuccessMessage(operation, receipt.tick);
  return receipt.reason === 'conflict'
    ? 'The simulation changed before your action. Review its current state and try again.'
    : 'That simulation action is unavailable in the current state.';
}
export function sendRunWithTimeout(
  link: { send: (command: object) => void; reconnect: () => void },
  command: object,
  remember: (timer: ReturnType<typeof setTimeout>) => void,
) {
  const timer = setTimeout(() => link.reconnect(), 8000);
  remember(timer);
  try {
    link.send(command);
  } catch {
    link.reconnect();
  }
}
