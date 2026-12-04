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
import { isHistoryEdit, isHistoryType } from '../src/shared/machine-history-command.ts';
import { isFragmentType } from '../src/shared/machine-fragment-command.ts';
import { isGroupActionType } from '../src/shared/machine-group-actions.ts';
import { ARRANGE_PARTS } from '../src/shared/machine-arrange-command.ts';
import { RoomEditHistory } from './machine-edit-history.ts';
import { HISTORY_KEY } from './machine-history-record.ts';
import { versionedRoomEdit } from './machine-versioned-edit.ts';

export class MachineRoomSession {
  private current = migrateRoomRecord(new Map());
  readonly sim = new MachineSimulation();
  readonly campaign = new RoomProgress();
  readonly history = new RoomEditHistory();
  private receipts: journal.EditReceipt[] = [];
  constructor(private readonly storage: RoomStorage) {}
  get record() {
    return this.current;
  }
  async load() {
    this.current = await loadRoom(this.storage);
    await this.campaign.load(this.storage, this.current);
    const entries = await this.storage.get([journal.RECEIPTS_KEY, journal.MEMBER_RECEIPTS_KEY, HISTORY_KEY]);
    this.receipts = journal.readReceiptJournals(entries, this.current.rev);
    await this.history.load(entries.get(HISTORY_KEY), this.current);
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
  private async commit(next: RoomRecord, receipt?: journal.EditReceipt, command?: Command) {
    const receipts = receipt ? journal.appendReceipt(this.receipts, receipt) : undefined;
    const progress = await this.campaign.prepare(this.storage, this.current, next, receipt?.actorId);
    const history = await this.history.prepare(this.current, next, receipt, command);
    await saveRoom(this.storage, next, receipts, progress.campaign, { ...progress.writes, [HISTORY_KEY]: history });
    this.campaign.committed(progress);
    this.history.committed(history);
    this.current = next;
    if (receipts) this.receipts = receipts;
  }
  private async resetTo(next: RoomRecord, receipt?: journal.EditReceipt, command?: Command) {
    // Freeze the old run while storage is pending. Do not discard it before commit.
    this.sim.stop();
    await this.commit(next, receipt, command);
    this.sim.reset(next.design);
  }
  async edit(msg: Command, receipt?: journal.EditReceipt) {
    const special =
      msg.t === ARRANGE_PARTS ||
      msg.t === TRANSLATE_PARTS ||
      isHistoryType(msg.t) ||
      isFragmentType(msg.t) ||
      isGroupActionType(msg.t);
    if (this.sim.running || (special && (!editProtocol.isCommandId(receipt?.actorId) || this.sim.phase !== 'edit')))
      return false;
    const history = isHistoryEdit(msg);
    const design = history
      ? this.history.apply(this.current, msg, receipt!.actorId!)
      : structuredClone(this.current.design);
    if (!design || (!history && !applyEdit(design, this.current.level, msg))) return false;
    await this.resetTo({ ...this.current, design, rev: this.current.rev + 1, won: false }, receipt, msg);
    return true;
  }
  versionedEdit(envelope: editProtocol.EditEnvelope, actorId?: string) {
    return versionedRoomEdit(this, this.receipts, envelope, actorId);
  }
  transport(msg: Command, hooks: RunHooks, actor?: string) {
    if (msg.t === 'run-switch') return commitRunSwitch(this.storage, this.current, this.sim, msg, hooks);
    return transportRoom(this, msg, hooks, (next) => this.resetTo(next, undefined, msg), actor);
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
