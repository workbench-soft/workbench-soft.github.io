import { isCommandId } from '../src/shared/machine-edit-envelope.ts';
import { isRunSpeed, type RunAck, type RunSpeed } from '../src/shared/machine-run-control-command.ts';
import { runInteger } from '../src/shared/machine-run-control-envelope.ts';
import { MAX_RUN_TICKS } from '../src/shared/machine-checkpoint.ts';

export const RUN_CONTROLS_KEY = 'room-run-controls-v1';
export const RUN_RECEIPT_LIMIT = 128;
export type RunReceipt = Omit<RunAck, 't'> & { actorId: string; fingerprint: string };
export type RunControlRecord = {
  schemaVersion: 1;
  designRev: number;
  blueprintHash: string;
  controlRev: number;
  speed: RunSpeed;
  receipts: RunReceipt[];
};

export function decodeRunControls(value: unknown): RunControlRecord | undefined {
  if (!value || typeof value !== 'object') return;
  const r = value as RunControlRecord;
  if (
    r.schemaVersion !== 1 ||
    !runInteger(r.designRev) ||
    !runInteger(r.controlRev) ||
    typeof r.blueprintHash !== 'string' ||
    !/^[a-f0-9]{64}$/.test(r.blueprintHash) ||
    !isRunSpeed(r.speed) ||
    !Array.isArray(r.receipts) ||
    r.receipts.length > RUN_RECEIPT_LIMIT
  )
    return;
  let previous = 0;
  const ids = new Set<string>();
  for (const entry of r.receipts) {
    if (
      !entry ||
      !isCommandId(entry.actorId) ||
      !isCommandId(entry.commandId) ||
      !/^[a-f0-9]{64}$/.test(entry.fingerprint) ||
      !runInteger(entry.rev) ||
      entry.rev > r.designRev ||
      !runInteger(entry.controlRev) ||
      entry.controlRev <= previous ||
      entry.controlRev > r.controlRev ||
      !runInteger(entry.tick, MAX_RUN_TICKS) ||
      (entry.runId !== undefined && !isCommandId(entry.runId)) ||
      (entry.runId === undefined && entry.tick !== 0)
    )
      return;
    const id = entry.actorId + ':' + entry.commandId;
    if (ids.has(id)) return;
    ids.add(id);
    previous = entry.controlRev;
  }
  return {
    schemaVersion: 1,
    designRev: r.designRev,
    blueprintHash: r.blueprintHash,
    controlRev: r.controlRev,
    speed: r.speed,
    receipts: r.receipts.map(({ actorId, commandId, fingerprint, rev, controlRev, runId, tick }) => ({
      actorId,
      commandId,
      fingerprint,
      rev,
      controlRev,
      ...(runId ? { runId } : {}),
      tick,
    })),
  };
}
