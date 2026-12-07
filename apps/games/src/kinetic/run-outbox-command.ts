import {
  RUN_PROTOCOL,
  type RunAck,
  type RunOperation,
  type RunCommand,
} from '../shared/machine-run-control-command.ts';
import { parseRunCommand } from '../shared/machine-run-control-envelope.ts';
import {
  parseTransportCommand,
  TRANSPORT_PROTOCOL,
  type Replacement,
  type TransportCommand,
} from '../shared/machine-transport-command.ts';
import type { RunSnapshot } from './run-outbox-flight.ts';

export type DurableOperation = RunOperation | Replacement;
export type DurableRunCommand = RunCommand | TransportCommand;
export const parseDurableRun = (value: unknown) => parseRunCommand(value) ?? parseTransportCommand(value);

export function stageRunCommand(state: RunSnapshot, op: DurableOperation, commandId: string) {
  const cursor = { commandId, expectedRev: state.rev, expectedControlRev: state.view.controlRev };
  return op.t === 'reset' || op.t === 'level'
    ? parseTransportCommand({
        ...cursor,
        t: 'transport-command',
        v: TRANSPORT_PROTOCOL,
        runId: state.view.runId,
        op,
      })
    : parseRunCommand({
        ...cursor,
        t: 'run-command',
        v: RUN_PROTOCOL,
        runId: state.view.runId ?? null,
        op,
      });
}

export function matchingRunAck(command: DurableRunCommand, receipt: RunAck) {
  if (receipt.controlRev !== command.expectedControlRev + 1) return false;
  if (command.t === 'transport-command')
    return receipt.rev === command.expectedRev + 1 && receipt.runId === undefined && receipt.tick === 0;
  if (receipt.rev !== command.expectedRev && !(command.op.t === 'step' && receipt.rev === command.expectedRev + 1))
    return false;
  if (command.runId !== null && command.runId !== receipt.runId) return false;
  return command.op.t !== 'step' || (!!receipt.runId && receipt.tick === command.op.expectedTick + 1);
}
