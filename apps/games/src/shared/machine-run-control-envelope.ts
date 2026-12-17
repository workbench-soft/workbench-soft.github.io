import { isCommandId } from './machine-edit-envelope.ts';
import { MAX_RUN_TICKS } from './machine-checkpoint.ts';
import { isRunSpeed, RUN_COMMAND, RUN_PROTOCOL, type RunCommand } from './machine-run-control-command.ts';
import { sha256Hex } from './sha256-hex.ts';

export const runInteger = (value: unknown, max = Number.MAX_SAFE_INTEGER - 1): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= max;

export function parseRunCommand(value: unknown): RunCommand | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const c = value as RunCommand;
  if (
    c.t !== RUN_COMMAND ||
    c.v !== RUN_PROTOCOL ||
    !isCommandId(c.commandId) ||
    !runInteger(c.expectedRev) ||
    !runInteger(c.expectedControlRev) ||
    (c.runId !== null && !isCommandId(c.runId)) ||
    !c.op ||
    typeof c.op !== 'object'
  )
    return;
  const op =
    c.op.t === 'step' && runInteger(c.op.expectedTick, MAX_RUN_TICKS)
      ? { t: 'step' as const, expectedTick: c.op.expectedTick }
      : c.op.t === 'speed' && isRunSpeed(c.op.speed)
        ? { t: 'speed' as const, speed: c.op.speed }
        : undefined;
  if (!op) return;
  return {
    t: RUN_COMMAND,
    v: RUN_PROTOCOL,
    commandId: c.commandId,
    expectedRev: c.expectedRev,
    expectedControlRev: c.expectedControlRev,
    runId: c.runId,
    op,
  };
}

export async function runFingerprint(c: RunCommand): Promise<string> {
  const value = [
    'run-control-v1',
    c.expectedRev,
    c.expectedControlRev,
    c.runId,
    c.op.t,
    c.op.t === 'step' ? c.op.expectedTick : c.op.speed,
  ];
  return sha256Hex(JSON.stringify(value));
}
