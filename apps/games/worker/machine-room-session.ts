import { bodies, seed } from '../src/shared/machine.ts';
import { migrateRoomRecord, type RoomRecord } from '../src/shared/machine-room-record.ts';
import { isLevel, levelBlueprint } from '../src/shared/machine-levels.ts';
import { applyEdit, type Command } from '../src/shared/machine-commands.ts';
import { MachineSimulation } from './machine-simulation.ts';
import { loadRoom, saveRoom, type RoomStorage } from './machine-room-storage.ts';

export class MachineRoomSession {
  private current = migrateRoomRecord(new Map());
  readonly sim = new MachineSimulation();

  constructor(private readonly storage: RoomStorage) {}

  get record() {
    return this.current;
  }

  async load() {
    this.current = await loadRoom(this.storage);
    this.sim.live = bodies(this.current.design);
    this.sim.won = this.current.won;
  }

  private async commit(next: RoomRecord) {
    await saveRoom(this.storage, next);
    this.current = next;
  }

  private async resetTo(next: RoomRecord) {
    // Freeze the old run while storage is pending. Do not discard it before commit.
    this.sim.stop();
    await this.commit(next);
    this.sim.reset(next.design);
  }

  async edit(msg: Command) {
    if (this.sim.running) return false;
    const design = structuredClone(this.current.design);
    if (!applyEdit(design, this.current.level, msg)) return false;
    await this.resetTo({ ...this.current, design, rev: this.current.rev + 1, won: false });
    return true;
  }

  async transport(msg: Command, hooks: Parameters<MachineSimulation['play']>[2]) {
    if (msg.t === 'level' && isLevel(msg.level)) {
      const level = msg.level;
      const design = level === -1 ? seed() : levelBlueprint(level);
      await this.resetTo({ ...this.current, level, design, rev: this.current.rev + 1, won: false });
    } else if (msg.t === 'play') {
      if (this.current.won) await this.resetTo({ ...this.current, rev: this.current.rev + 1, won: false });
      if (hooks.hasPeers()) this.sim.play(this.current.design, this.current.level, hooks);
    } else if (msg.t === 'reset') {
      await this.resetTo({ ...this.current, rev: this.current.rev + 1, won: false });
    } else if (msg.t === 'pause') this.sim.stop();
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
