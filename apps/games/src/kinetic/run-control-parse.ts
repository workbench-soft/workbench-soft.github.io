import { isCommandId } from '../shared/machine-edit-envelope.ts';
import { MAX_RUN_TICKS, RUN_BUDGET_MS } from '../shared/machine-checkpoint.ts';
import { isRunSpeed, type RunAck, type RunReject, type RunControlView } from '../shared/machine-run-control-command.ts';
import { runInteger } from '../shared/machine-run-control-envelope.ts';

export function parseRunView(value: unknown): RunControlView | undefined {
  if (!value || typeof value !== 'object') return;
  const v = value as RunControlView;
  if (!runInteger(v.controlRev) || !runInteger(v.tick, MAX_RUN_TICKS) || !isRunSpeed(v.speed)) return;
  if (!Number.isFinite(v.elapsedMs) || v.elapsedMs < 0 || v.elapsedMs > RUN_BUDGET_MS) return;
  if (v.runId !== undefined && !isCommandId(v.runId)) return;
  if (!['edit', 'running', 'paused', 'victory', 'timeout'].includes(v.phase)) return;
  if ((!v.runId && (v.tick > 0 || v.phase !== 'edit')) || (v.phase === 'edit' && (v.runId || v.tick))) return;
  return {
    controlRev: v.controlRev,
    tick: v.tick,
    speed: v.speed,
    elapsedMs: v.elapsedMs,
    phase: v.phase,
    ...(v.runId && { runId: v.runId }),
  };
}

export function parseRunResult(value: unknown): RunAck | RunReject | undefined {
  if (!value || typeof value !== 'object') return;
  const r = value as RunAck | RunReject;
  if (!isCommandId(r.commandId) || !runInteger(r.rev) || !runInteger(r.controlRev)) return;
  if (r.t === 'run-ack' && runInteger(r.tick, MAX_RUN_TICKS) && (r.runId === undefined || isCommandId(r.runId))) {
    return {
      t: r.t,
      commandId: r.commandId,
      rev: r.rev,
      controlRev: r.controlRev,
      tick: r.tick,
      ...(r.runId && { runId: r.runId }),
    };
  }
  if (r.t === 'run-reject' && ['conflict', 'invalid', 'id-reused', 'unavailable'].includes(r.reason)) {
    return { t: r.t, commandId: r.commandId, rev: r.rev, controlRev: r.controlRev, reason: r.reason };
  }
}
