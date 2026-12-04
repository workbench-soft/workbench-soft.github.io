import { migrateRoomRecord, type RoomRecord } from '../src/shared/machine-room-record.ts';
import { applyEdit, type Command } from '../src/shared/machine-commands.ts';
import * as editProtocol from '../src/shared/machine-edit-envelope.ts';
import * as journal from './machine-edit-receipts.ts';
import { MachineSimulation } from './machine-simulation.ts';
import { loadRoom, saveRoom, type RoomStorage } from './machine-room-storage.ts';
import { restoreCheckpoint } from './machine-checkpoint-storage.ts';
import { commitRunSwitch } from './machine-room-switch.ts';
import { transportRoom } from './machine-room-transport.ts';
import type { RunHooks } from './machine-run-hooks.ts';
import { RoomProgress } from './machine-room-progress.ts';
import { TRANSLATE_PARTS } from '../src/shared/machine-translate.ts';

export class MachineRoomSession {
  private current = migrateRoomRecord(new Map());
  readonly sim = new MachineSimulation();
  readonly campaign = new RoomProgress();
  private receipts: journal.EditReceipt[] = [];
  constructor(private readonly storage: RoomStorage) {}
  get record() {
    return this.current;
  }
  async load() {
    this.current = await loadRoom(this.storage);
    await this.campaign.load(this.storage, this.current);
    const entries = await this.storage.get([journal.RECEIPTS_KEY, journal.MEMBER_RECEIPTS_KEY]);
    this.receipts = journal.readReceiptJournals(entries, this.current.rev);
    this.sim.reset(this.current.design);
    this.sim.won = this.current.won;
    await restoreCheckpoint(this.storage, this.current, this.sim);
  }
  async checkpoint(actor?: string) {
    await this.campaign.checkpoint(this.storage, this.current, this.sim, actor);
  }
  async pause() {
    this.sim.stop();
    await this.checkpoint();
  }
  private async commit(next: RoomRecord, receipt?: journal.EditReceipt) {
    const receipts = receipt ? journal.appendReceipt(this.receipts, receipt) : undefined;
    const progress = await this.campaign.prepare(this.storage, this.current, next, receipt?.actorId);
    await saveRoom(this.storage, next, receipts, progress.campaign, progress.writes);
    this.campaign.committed(progress);
    this.current = next;
    if (receipts) this.receipts = receipts;
  }
  private async resetTo(next: RoomRecord, receipt?: journal.EditReceipt) {
    // Freeze the old run while storage is pending. Do not discard it before commit.
    this.sim.stop();
    await this.commit(next, receipt);
    this.sim.reset(next.design);
  }
  async edit(msg: Command, receipt?: journal.EditReceipt) {
    const group = msg.t === TRANSLATE_PARTS;
    if (this.sim.running || (group && (!receipt?.actorId || this.sim.phase !== 'edit'))) return false;
    const design = structuredClone(this.current.design);
    if (!applyEdit(design, this.current.level, msg)) return false;
    await this.resetTo({ ...this.current, design, rev: this.current.rev + 1, won: false }, receipt);
    return true;
  }
  async versionedEdit(
    envelope: editProtocol.EditEnvelope,
    actorId?: string,
  ): Promise<editProtocol.EditAck | editProtocol.EditReject> {
    const { commandId, expectedRev } = envelope;
    const reject = (reason: editProtocol.EditReject['reason']): editProtocol.EditReject => ({
      t: 'edit-reject',
      commandId,
      rev: this.current.rev,
      reason,
    });
    if (envelope.edit.t === TRANSLATE_PARTS && !editProtocol.isCommandId(actorId)) return reject('invalid');
    const wasRunning = this.sim.running;
    const fingerprint = await editProtocol.editFingerprint(envelope);
    const previous = journal.matchReceipt(this.receipts, envelope, fingerprint, actorId);
    if (previous === 'id-reused') return reject('id-reused');
    if (previous) return { t: 'edit-ack', commandId, rev: previous.rev };
    if (expectedRev !== this.current.rev) return reject('conflict');
    if (wasRunning || this.sim.running) return reject('invalid');
    const receipt = { commandId, fingerprint, rev: expectedRev + 1, ...(actorId ? { actorId } : {}) };
    if (!(await this.edit(envelope.edit, receipt))) return reject('invalid');
    return { t: 'edit-ack', commandId, rev: receipt.rev };
  }
  transport(msg: Command, hooks: RunHooks, actor?: string) {
    if (msg.t === 'run-switch') return commitRunSwitch(this.storage, this.current, this.sim, msg, hooks);
    return transportRoom(this, msg, hooks, (next) => this.resetTo(next), actor);
  }
  async victory() {
    if (this.current.won) return;
    try {
      await this.commit({ ...this.current, rev: this.current.rev + 1, won: true });
    } catch (error) {
      // An uncommitted outcome must not be announced as a victory.
      this.sim.won = false;
      throw error;
    }
  }
}
