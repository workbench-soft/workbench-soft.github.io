import { isCommandId } from './machine-edit-envelope.ts';
import { isLevel } from './machine-levels.ts';
import { runInteger } from './machine-run-control-envelope.ts';

export const TRANSPORT_COMMAND = 'transport-command';
export const TRANSPORT_PROTOCOL = 1;
export const TRANSPORT_CAPABILITIES = ['reset', 'level', 'play', 'pause'] as const;
export type Replacement = { t: 'reset' } | { t: 'level'; level: number };
export type TransportOperation = Replacement | { t: 'play'; restart: boolean } | { t: 'pause' };
export type TransportCommand = {
  t: typeof TRANSPORT_COMMAND;
  v: typeof TRANSPORT_PROTOCOL;
  commandId: string;
  expectedRev: number;
  expectedControlRev: number;
  runId?: string;
  op: TransportOperation;
};

export function parseTransportCommand(value: unknown): TransportCommand | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const c = value as TransportCommand;
  if (
    c.t !== TRANSPORT_COMMAND ||
    c.v !== TRANSPORT_PROTOCOL ||
    !isCommandId(c.commandId) ||
    !runInteger(c.expectedRev) ||
    !runInteger(c.expectedControlRev) ||
    (c.runId !== undefined && !isCommandId(c.runId)) ||
    !c.op ||
    typeof c.op !== 'object' ||
    Array.isArray(c.op)
  )
    return;
  const op: TransportOperation | undefined =
    c.op.t === 'reset' || c.op.t === 'pause'
      ? { t: c.op.t }
      : c.op.t === 'level' && isLevel(c.op.level)
        ? { t: 'level', level: c.op.level }
        : c.op.t === 'play' && typeof c.op.restart === 'boolean'
          ? { t: 'play', restart: c.op.restart }
          : undefined;
  if (!op) return;
  return {
    t: TRANSPORT_COMMAND,
    v: TRANSPORT_PROTOCOL,
    commandId: c.commandId,
    expectedRev: c.expectedRev,
    expectedControlRev: c.expectedControlRev,
    ...(c.runId ? { runId: c.runId } : {}),
    op,
  };
}

export async function transportFingerprint(c: TransportCommand) {
  const data = ['room-transport-v1', c.expectedRev, c.expectedControlRev, c.runId ?? null, c.op];
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(data)));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
