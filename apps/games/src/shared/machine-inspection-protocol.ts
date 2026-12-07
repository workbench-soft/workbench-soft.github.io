import { isCommandId } from './machine-edit-envelope.ts';
import type { RunControlView } from './machine-run-control-command.ts';
import type { PartObservation } from './machine-inspection.ts';

export const INSPECTION_PROTOCOL = 1;
export const INSPECTION_INTERVAL_MS = 250;
export const INSPECTION_BYTES = 1536;
export const INSPECTION_RESERVE = INSPECTION_BYTES * 4;
export type InspectionCommand =
  | { t: 'inspect-subscribe'; v: 1; requestId: string; partId: string | null }
  | { t: 'replay-request'; v: 1; requestId: string; expectedRev: number; expectedControlRev: number };
export type InspectionFrame = {
  t: 'inspection';
  v: 1;
  requestId: string;
  rev: number;
  runControl: RunControlView;
  observation: PartObservation | null;
};
export function isPartIdentity(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9-]{1,48}$/.test(value);
}
export function parseInspectionCommand(value: unknown): InspectionCommand | undefined {
  if (!value || typeof value !== 'object') return;
  const v = value as InspectionCommand;
  if (v.v !== INSPECTION_PROTOCOL || !isCommandId(v.requestId)) return;
  if (v.t === 'inspect-subscribe' && (v.partId === null || isPartIdentity(v.partId)))
    return { t: v.t, v: 1, requestId: v.requestId, partId: v.partId };
  if (v.t === 'replay-request' && [v.expectedRev, v.expectedControlRev].every((n) => Number.isSafeInteger(n) && n >= 0))
    return {
      t: v.t,
      v: 1,
      requestId: v.requestId,
      expectedRev: v.expectedRev,
      expectedControlRev: v.expectedControlRev,
    };
}
