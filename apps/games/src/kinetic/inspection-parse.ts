import { isCommandId } from '../shared/machine-edit-envelope.ts';
import { isPartIdentity, type InspectionFrame } from '../shared/machine-inspection-protocol.ts';
import { INSPECTION_CONTACT_LIMIT, type PartObservation } from '../shared/machine-inspection.ts';
import { MAX_RUN_TICKS } from '../shared/machine-checkpoint.ts';
import { parseRunView } from './run-control-parse.ts';

const tick = (n: number) => Number.isSafeInteger(n) && n >= 0 && n <= MAX_RUN_TICKS;
function observation(value: unknown, at: number): PartObservation | undefined {
  if (!value || typeof value !== 'object') return;
  const v = value as PartObservation;
  if (
    !isPartIdentity(v.id) ||
    ![v.vx, v.vy, v.spin].every(Number.isFinite) ||
    (v.signal !== null && typeof v.signal !== 'boolean') ||
    typeof v.truncated !== 'boolean' ||
    (v.switchOn !== undefined && typeof v.switchOn !== 'boolean') ||
    !Array.isArray(v.contacts) ||
    v.contacts.length > INSPECTION_CONTACT_LIMIT
  )
    return;
  if (
    v.timer &&
    (!tick(v.timer.durationTicks) ||
      v.timer.durationTicks < 1 ||
      (v.timer.remainingTicks !== null &&
        (!tick(v.timer.remainingTicks) || v.timer.remainingTicks > v.timer.durationTicks)))
  )
    return;
  if (
    v.contacts.some(
      (c) =>
        !c ||
        !isPartIdentity(c.id) ||
        !tick(c.startTick) ||
        !tick(c.endTick) ||
        c.endTick < c.startTick ||
        c.endTick > at,
    )
  )
    return;
  return {
    id: v.id,
    vx: v.vx,
    vy: v.vy,
    spin: v.spin,
    signal: v.signal,
    truncated: v.truncated,
    contacts: v.contacts.map(({ id, startTick, endTick }) => ({ id, startTick, endTick })),
    ...(v.switchOn === undefined ? {} : { switchOn: v.switchOn }),
    ...(v.timer ? { timer: { ...v.timer } } : {}),
  };
}
export function parseInspectionFrame(value: unknown): InspectionFrame | undefined {
  if (!value || typeof value !== 'object') return;
  const frame = value as InspectionFrame,
    runControl = parseRunView(frame.runControl);
  if (
    frame.t !== 'inspection' ||
    frame.v !== 1 ||
    !isCommandId(frame.requestId) ||
    !Number.isSafeInteger(frame.rev) ||
    frame.rev < 0 ||
    !runControl
  )
    return;
  const observed = frame.observation === null ? null : observation(frame.observation, runControl.tick);
  if (observed === undefined) return;
  return { t: 'inspection', v: 1, requestId: frame.requestId, rev: frame.rev, runControl, observation: observed };
}
export function inspectionError(value: unknown) {
  if (!value || typeof value !== 'object') return;
  const v = value as { t: string; v: number; requestId: string; message: string; code?: unknown };
  if (
    v.t === 'inspection-error' &&
    v.v === 1 &&
    isCommandId(v.requestId) &&
    typeof v.message === 'string' &&
    v.message.length <= 512
  )
    return v;
}
