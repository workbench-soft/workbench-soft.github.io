import { advanceRun, createRun } from '../shared/machine-run-lifecycle.ts';
import { MAX_RUN_TICKS, RUN_BUDGET_MS } from '../shared/machine-checkpoint.ts';
import { applySwitchEvent, MAX_SWITCH_EVENTS, type RunSwitchEvent } from '../shared/machine-run-switch-events.ts';
import type { Command } from '../shared/machine-commands.ts';
import type { MachinePhase } from '../shared/machine-phase.ts';
import type { LocalDraft } from './local-draft-record.ts';

export class LocalRun {
  live;
  phase: MachinePhase = 'edit';
  runId?: string;
  tick = 0;
  elapsedMs = 0;
  events: RunSwitchEvent[] = [];
  overloaded = false;

  constructor(readonly draft: LocalDraft) {
    this.live = createRun(draft.backup.design);
  }

  play() {
    if (this.phase === 'timeout' || this.phase === 'victory') return false;
    this.runId ??= crypto.randomUUID();
    this.overloaded = false;
    this.phase = 'running';
    return true;
  }

  pause() {
    if (this.phase === 'running') this.phase = 'paused';
  }

  advance(milliseconds: number) {
    if (this.phase !== 'running') return;
    this.elapsedMs = Math.min(RUN_BUDGET_MS, this.elapsedMs + Math.max(0, milliseconds));
    const target = Math.min(MAX_RUN_TICKS, Math.floor((this.elapsedMs * 60) / 1000));
    const steps = Math.min(8, Math.max(0, target - this.tick));
    for (let i = 0; i < steps; i++) {
      this.tick++;
      if (advanceRun(this.live, this.draft.backup.design, this.draft.backup.level)) {
        this.phase = 'victory';
        return;
      }
    }
    if (target - this.tick > 0) {
      this.elapsedMs = (this.tick * 1000) / 60;
      this.overloaded = true;
      this.phase = 'paused';
      return;
    }
    if (this.elapsedMs >= RUN_BUDGET_MS || this.tick >= MAX_RUN_TICKS) this.phase = 'timeout';
  }

  switch(command: Command) {
    if (
      !['running', 'paused'].includes(this.phase) ||
      command.runId !== this.runId ||
      command.switchRevision !== this.events.length ||
      this.events.length >= MAX_SWITCH_EVENTS ||
      typeof command.id !== 'string' ||
      typeof command.on !== 'boolean'
    )
      return false;
    const event = { tick: this.tick, partId: command.id, on: command.on };
    if (!applySwitchEvent(this.live, event)) return false;
    this.events.push(event);
    return true;
  }
}
