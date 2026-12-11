import { advanceRun, createRun } from '../shared/machine-run-lifecycle.ts';
import { RunTimebase } from '../shared/machine-run-timebase.ts';
import { isRunSpeed, type RunSpeed } from '../shared/machine-run-control-command.ts';
import type { RunSwitchEvent } from '../shared/machine-run-switch-events.ts';
import type { Command } from '../shared/machine-commands.ts';
import type { MachinePhase } from '../shared/machine-phase.ts';
import { mechanicalRunIssue } from '../shared/machine-run-validation.ts';
import type { LocalDraft } from './local-draft-record.ts';
import { advanceLocalRun, switchLocalRun } from './local-run-advance.ts';

export class LocalRun extends RunTimebase {
  live;
  phase: MachinePhase = 'edit';
  events: RunSwitchEvent[] = [];
  overloaded = false;
  /** A coded W17 terrain failure that paused the run. */
  terrainNotice?: string;
  controlRev = 0;
  get clock() {
    return this;
  }
  override get elapsedMs() {
    return super.elapsedMs;
  }
  set elapsedMs(value: number) {
    this.restore(this.runId, this.tick, value);
  }

  constructor(readonly draft: LocalDraft) {
    super();
    this.live = createRun(draft.backup.design);
  }
  play() {
    if (this.expired || this.phase === 'timeout' || this.phase === 'victory') return false;
    if (this.phase === 'running') return true;
    this.prepare();
    this.resumed();
    this.overloaded = false;
    this.terrainNotice = undefined;
    this.phase = 'running';
    this.controlRev++;
    return true;
  }
  pause() {
    if (this.phase === 'running') {
      this.phase = 'paused';
      this.controlRev++;
    }
  }
  setSpeed(speed: RunSpeed) {
    if (!isRunSpeed(speed) || this.expired || this.phase === 'victory' || this.phase === 'timeout') return false;
    this.speed = speed;
    this.controlRev++;
    return true;
  }
  step() {
    if ((this.phase !== 'edit' && this.phase !== 'paused') || this.expired) return false;
    if (!this.runId && mechanicalRunIssue(this.draft.backup.design, this.draft.backup.level)) return false;
    if (!this.manualStep()) return false;
    const won = advanceRun(this.live, this.draft.backup.design, this.draft.backup.level);
    this.phase = won ? 'victory' : this.expired ? 'timeout' : 'paused';
    this.controlRev++;
    return true;
  }
  advance(milliseconds: number) {
    advanceLocalRun(this, milliseconds);
  }
  switch(command: Command) {
    return switchLocalRun(this, command);
  }
}
