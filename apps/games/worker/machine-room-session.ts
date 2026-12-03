import { seed } from '../src/shared/machine.ts';
import { migrateRoomRecord, type RoomRecord } from '../src/shared/machine-room-record.ts';
import { isLevel, levelBlueprint } from '../src/shared/machine-levels.ts';
import { applyEdit, type Command } from '../src/shared/machine-commands.ts';
import * as editProtocol from '../src/shared/machine-edit-envelope.ts';
import * as journal from './machine-edit-receipts.ts';
import { MachineSimulation } from './machine-simulation.ts';
import { loadRoom, saveRoom, type RoomStorage } from './machine-room-storage.ts';
import { restoreCheckpoint, saveCheckpoint } from './machine-checkpoint-storage.ts';

export class MachineRoomSession {
  private current = migrateRoomRecord(new Map());
  readonly sim = new MachineSimulation();
  private receipts: journal.EditReceipt[] = [];

  constructor(private readonly storage: RoomStorage) {}

  get record() {
    return this.current;
  }

  async load() {
    this.current = await loadRoom(this.storage);
    const entries = await this.storage.get([journal.RECEIPTS_KEY, journal.MEMBER_RECEIPTS_KEY]);
    this.receipts = journal.readReceiptJournals(entries, this.current.rev);
    this.sim.reset(this.current.design);
    this.sim.won = this.current.won;
    await restoreCheckpoint(this.storage, this.current, this.sim);
  }

  async checkpoint() {
    await saveCheckpoint(this.storage, this.current, this.sim);
  }

  async pause() {
    this.sim.stop();
    await this.checkpoint();
  }

  private async commit(next: RoomRecord, receipt?: journal.EditReceipt) {
    const receipts = receipt ? journal.appendReceipt(this.receipts, receipt) : undefined;
    await saveRoom(this.storage, next, receipts);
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
    if (this.sim.running) return false;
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

  async transport(msg: Command, hooks: Parameters<MachineSimulation['play']>[2]) {
    if (msg.t === 'level' && isLevel(msg.level)) {
      const level = msg.level;
      const design = level === -1 ? seed() : levelBlueprint(level);
      await this.resetTo({ ...this.current, level, design, rev: this.current.rev + 1, won: false });
    } else if (msg.t === 'play') {
      if (this.current.won) await this.resetTo({ ...this.current, rev: this.current.rev + 1, won: false });
      if (hooks.hasPeers() && !this.sim.running && !this.sim.won) {
        this.sim.clock.prepare();
        await this.checkpoint();
        if (hooks.hasPeers()) this.sim.play(this.current.design, this.current.level, hooks);
      }
    } else if (msg.t === 'reset') {
      await this.resetTo({ ...this.current, rev: this.current.rev + 1, won: false });
    } else if (msg.t === 'pause') await this.pause();
    else return false;
    return true;
  }

  async victory() {
    try {
      await this.commit({ ...this.current, rev: this.current.rev + 1, won: true });
    } catch (error) {
      // An uncommitted outcome must not be announced as a victory.
      this.sim.won = false;
      throw error;
    }
  }
}
