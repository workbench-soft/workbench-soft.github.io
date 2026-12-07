import type { RunAck, RunReject, RunControlView } from '../shared/machine-run-control-command.ts';
import { matchingRunAck, stageRunCommand, type DurableOperation } from './run-outbox-command.ts';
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
  create(op: DurableOperation, commandId: string): PendingRun | undefined {
    const state = this.snapshot;
    if (this.pending || !state?.capabilities.includes(op.t)) return;
    const command = stageRunCommand(state, op, commandId);
    if (command) return { schemaVersion: 1, room: this.room, actor: this.actor, createdAt: Date.now(), command };
  }
  accept(receipt: RunReceipt) {
    const command = this.pending?.command;
    if (!command || this.receipt || receipt.commandId !== command.commandId) return false;
    if (receipt.t === 'run-ack' && !matchingRunAck(command, receipt)) return false;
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
    if (r.t === 'run-reject' || s.view.controlRev > r.controlRev) return true;
    if (this.pending?.command.t === 'transport-command') {
      const op = this.pending.command.op.t;
      const pose = s.pose;
      if (!pose || pose.controlRev !== r.controlRev || pose.runId !== r.runId || pose.tick < r.tick) return false;
      if (op === 'reset' || op === 'level') return s.view.phase === 'edit' && pose.tick === 0;
      return op === 'play' ? s.view.phase !== 'edit' : s.view.phase === 'paused' || s.view.phase === 'timeout';
    }
    if (this.pending?.command.op.t !== 'step') return true;
    return !!s.pose && s.pose.runId === r.runId && s.pose.controlRev === r.controlRev && s.pose.tick >= r.tick;
  }
}
