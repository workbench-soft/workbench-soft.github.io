import { migrateRoomRecord, type RoomRecord } from '../src/shared/machine-room-record.ts';
import type { Command } from '../src/shared/machine-commands.ts';
import type { EditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import type { RunCommand } from '../src/shared/machine-run-control-command.ts';
import type { RunSwitchEvent } from '../src/shared/machine-run-switch-events.ts';
import type { EditReceipt } from './machine-edit-receipts.ts';
import { MachineSimulation } from './machine-simulation.ts';
import { loadRoom, type RoomStorage } from './machine-room-storage.ts';
import { loadSession } from './machine-session-load.ts';
import { commitRunSwitch } from './machine-room-switch.ts';
import { transportRoom } from './machine-room-transport.ts';
import type { RunHooks } from './machine-run-hooks.ts';
import { RoomProgress } from './machine-room-progress.ts';
import { RoomEditHistory } from './machine-edit-history.ts';
import { versionedRoomEdit } from './machine-versioned-edit.ts';
import { sessionEdit } from './machine-session-edit.ts';
import { commitSession } from './machine-session-commit.ts';
import { RoomRunControls } from './machine-run-controls.ts';
import { commitRunControl } from './machine-run-control-commit.ts';
import { versionedRunControl } from './machine-versioned-run-control.ts';
import type { RunReceipt } from './machine-run-control-record.ts';
import { rollbackVictory } from './machine-victory-rollback.ts';
import { pauseAndPersist } from './machine-checkpoint-recovery.ts';
import { RoomPolicyStore } from './machine-room-policy-store.ts';
import { RoomRounds } from './machine-room-rounds.ts';

export class MachineRoomSession {
  private current = migrateRoomRecord(new Map());
  readonly sim = new MachineSimulation();
  readonly campaign = new RoomProgress();
  readonly history = new RoomEditHistory();
  readonly controls = new RoomRunControls();
  readonly policy = new RoomPolicyStore();
  readonly rounds = new RoomRounds();
  private receipts: EditReceipt[] = [];
  constructor(readonly storage: RoomStorage) {}
  get record() {
    return this.current;
  }
  async load() {
    this.current = await loadRoom(this.storage);
    this.receipts = await loadSession(this, this.storage);
    await this.policy.load(this.storage);
  }
  checkpoint(actor?: string) {
    return this.campaign.checkpoint(this.storage, this.current, this.sim, actor);
  }
  pause() {
    return pauseAndPersist(this);
  }
  private async commit(
    next: RoomRecord,
    receipt?: EditReceipt,
    command?: Command,
    runReceipt?: RunReceipt,
    actor?: string,
  ) {
    this.receipts = await commitSession(this, this.storage, next, this.receipts, receipt, command, runReceipt, actor);
    this.current = next;
  }
  async resetTo(next: RoomRecord, receipt?: EditReceipt, command?: Command, actor?: string, runReceipt?: RunReceipt) {
    this.sim.stop();
    await this.commit(next, receipt, command, runReceipt, actor);
    this.sim.reset(next.design);
    if (command?.t === 'play' && runReceipt?.runId) this.sim.clock.restore(runReceipt.runId, 0, 0);
  }
  edit(msg: Command, receipt?: EditReceipt, actor?: string) {
    return sessionEdit(this, msg, receipt, actor);
  }
  versionedEdit(envelope: EditEnvelope, actorId?: string) {
    return versionedRoomEdit(this, this.receipts, envelope, actorId);
  }
  transition(actor?: string, events?: readonly RunSwitchEvent[], receipt?: RunReceipt) {
    return commitRunControl(this, this.storage, receipt, actor, events);
  }
  runCommand(command: RunCommand, actor: string | undefined, hooks: RunHooks) {
    return versionedRunControl(this, command, actor, hooks);
  }
  transport(msg: Command, hooks: RunHooks, actor?: string) {
    if (msg.t === 'run-switch')
      return commitRunSwitch(this.storage, this.current, this.sim, msg, hooks, (events) =>
        this.transition(actor, events),
      );
    return transportRoom(this, msg, hooks, (next) => this.resetTo(next, undefined, msg), actor);
  }
  async victory(receipt?: RunReceipt, actor?: string) {
    if (this.current.won) return;
    try {
      const next = { ...this.current, rev: this.current.rev + 1, won: true };
      await this.commit(next, undefined, undefined, receipt, actor);
    } catch (error) {
      if (!receipt && this.sim.won) rollbackVictory(this.sim, this.current);
      this.sim.won = false;
      throw error;
    }
  }
}
