import {
  RUN_PROTOCOL,
  type RunAck,
  type RunOperation,
  type RunCommand,
  type RunControlView,
} from '../shared/machine-run-control-command.ts';
import { parseRunCommand } from '../shared/machine-run-control-envelope.ts';
import {
  parseTransportCommand,
  TRANSPORT_PROTOCOL,
  type TransportOperation,
  type TransportCommand,
} from '../shared/machine-transport-command.ts';
import { isLevel } from '../shared/machine-levels.ts';
import type { RunSnapshot } from './run-outbox-flight.ts';

export type DurableOperation = RunOperation | TransportOperation;
export type DurableRunCommand = RunCommand | TransportCommand;
export const parseDurableRun = (value: unknown) => parseRunCommand(value) ?? parseTransportCommand(value);

export function stageRunCommand(state: RunSnapshot, op: DurableOperation, commandId: string) {
  const cursor = { commandId, expectedRev: state.rev, expectedControlRev: state.view.controlRev };
  return op.t !== 'step' && op.t !== 'speed'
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
  if (command.t === 'transport-command') {
    const { op } = command;
    if (op.t === 'reset' || op.t === 'level')
      return receipt.rev === command.expectedRev + 1 && receipt.runId === undefined && receipt.tick === 0;
    if (op.t === 'play' && op.restart)
      return (
        receipt.rev === command.expectedRev + 1 && !!receipt.runId && receipt.runId !== command.runId && !receipt.tick
      );
    return (
      receipt.rev === command.expectedRev &&
      !!receipt.runId &&
      (!command.runId ? op.t === 'play' && receipt.tick === 0 : command.runId === receipt.runId)
    );
  }
  if (receipt.rev !== command.expectedRev && !(command.op.t === 'step' && receipt.rev === command.expectedRev + 1))
    return false;
  if (command.runId !== null && command.runId !== receipt.runId) return false;
  return command.op.t !== 'step' || (!!receipt.runId && receipt.tick === command.op.expectedTick + 1);
}

export function transportOperation(value: object, view?: RunControlView): TransportOperation | undefined {
  if (!('t' in value)) return;
  if (value.t === 'reset' || value.t === 'pause') return { t: value.t };
  if (value.t === 'play' && view) return { t: 'play', restart: view.phase === 'victory' };
  if (value.t === 'level' && 'level' in value && isLevel(value.level)) return { t: 'level', level: value.level };
}
