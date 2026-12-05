import {
  RUN_PROTOCOL,
  type RunAck,
  type RunReject,
  type RunOperation,
  type RunControlView,
} from '../shared/machine-run-control-command.ts';
import { parseRunCommand } from '../shared/machine-run-control-envelope.ts';
import type { PendingRun } from './run-outbox-record.ts';
import type { RunPose } from './run-control-state.ts';

export type RunReceipt = RunAck | RunReject;
export type RunSnapshot = { rev: number; view: RunControlView; capabilities: readonly string[]; pose?: RunPose };
export class RunFlight {
  pending?: PendingRun;
  receipt?: RunReceipt;
  snapshot?: RunSnapshot;
  constructor(
    readonly room: string,
    readonly actor: string,
  ) {}
  restore(entry?: PendingRun) {
    if (entry && (entry.room !== this.room || entry.actor !== this.actor)) throw Error('Run identity mismatch');
    this.pending = entry;
    this.receipt = undefined;
  }
  create(op: RunOperation, commandId: string): PendingRun | undefined {
    const state = this.snapshot;
    if (this.pending || !state?.capabilities.includes(op.t)) return;
    const command = parseRunCommand({
      t: 'run-command',
      v: RUN_PROTOCOL,
      commandId,
      expectedRev: state.rev,
      expectedControlRev: state.view.controlRev,
      runId: state.view.runId ?? null,
      op,
    });
    if (command) return { schemaVersion: 1, room: this.room, actor: this.actor, createdAt: Date.now(), command };
  }
  accept(receipt: RunReceipt) {
    const command = this.pending?.command;
    if (!command || this.receipt || receipt.commandId !== command.commandId) return false;
    if (receipt.t === 'run-ack') {
      if (receipt.controlRev !== command.expectedControlRev + 1) return false;
      if (receipt.rev !== command.expectedRev && !(command.op.t === 'step' && receipt.rev === command.expectedRev + 1))
        return false;
      if (command.runId !== null && command.runId !== receipt.runId) return false;
      if (command.op.t === 'step' && (!receipt.runId || receipt.tick !== command.op.expectedTick + 1)) return false;
    }
    this.receipt = receipt;
    return true;
  }
  get replay() {
    const pending = this.pending;
    return pending && !this.receipt && this.snapshot?.capabilities.includes(pending.command.op.t)
      ? pending.command
      : undefined;
  }
  get canSettle() {
    const r = this.receipt,
      s = this.snapshot;
    if (!r || !s || s.rev < r.rev || s.view.controlRev < r.controlRev) return false;
    if (r.t === 'run-reject' || s.view.controlRev > r.controlRev || this.pending?.command.op.t !== 'step') return true;
    return !!s.pose && s.pose.runId === r.runId && s.pose.controlRev === r.controlRev && s.pose.tick >= r.tick;
  }
}
