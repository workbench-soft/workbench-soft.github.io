import type { Blueprint, Body } from '../src/shared/machine.ts';
import { advanceRun, createRun } from '../src/shared/machine-run-lifecycle.ts';
import type { RunCheckpoint } from '../src/shared/machine-checkpoint.ts';
import { activeSignals } from '../src/shared/machine-signals.ts';
import { drainImpact } from '../src/shared/machine-impacts.ts';
import type { MachinePhase } from '../src/shared/machine-phase.ts';
import { deltaFramePoses } from './machine-frame.ts';
import { completedGoals } from '../src/shared/machine-objectives.ts';
import { RunClock } from './machine-run-clock.ts';
import type { RunHooks } from './machine-run-hooks.ts';

const TIMEOUT_NOTICE = {
  t: 'notice',
  message: 'Time limit reached. Reset the machine or edit your design to try again.',
};
export class MachineSimulation {
  live: Body[] = [];
  running = false;
  won = false;
  recoveryNotice?: string;
  readonly clock = new RunClock();
  private timer: ReturnType<typeof setInterval> | null = null;
  private frame = 0;
  private lastCheckpoint = 0;

  get phase(): MachinePhase {
    if (this.won) return 'victory';
    if (this.running) return 'running';
    if (this.clock.expired) return 'timeout';
    return this.clock.runId ? 'paused' : 'edit';
  }

  get outcome() {
    return { won: this.won, progress: completedGoals(this.live), signals: activeSignals(this.live) };
  }

  reset(design: Blueprint) {
    this.stop();
    this.clock.reset();
    this.live = createRun(design);
    this.won = false;
    this.recoveryNotice = undefined;
  }

  restore(live: Body[], saved: RunCheckpoint) {
    this.stop();
    this.live = live;
    this.clock.restore(saved.runId, saved.tick, saved.elapsedMs);
  }

  play(design: Blueprint, level: number, hooks: RunHooks) {
    if (this.running) return;
    if (this.clock.expired) {
      hooks.broadcast(TIMEOUT_NOTICE);
      return;
    }
    this.running = true;
    this.recoveryNotice = undefined;
    this.clock.start();
    this.lastCheckpoint = Date.now();
    this.timer = setInterval(() => this.advance(design, level, hooks), 1000 / 15);
  }

  private advance(design: Blueprint, level: number, hooks: RunHooks) {
    if (!hooks.hasPeers() || this.clock.expired) {
      this.stop();
      if (this.clock.expired) hooks.broadcast(TIMEOUT_NOTICE);
      hooks.changed();
      return;
    }
    const steps = this.clock.stepsForFrame();
    for (let i = 0; i < steps; i++) {
      this.clock.tick++;
      if (advanceRun(this.live, design, level)) {
        this.won = true;
        this.stop();
        hooks.victory();
        return;
      }
    }
    hooks.broadcast({
      t: 'frame',
      frame: ++this.frame,
      ...this.outcome,
      impact: drainImpact(this.live),
      live: deltaFramePoses(this.live, this.frame),
    });
    if (Date.now() - this.lastCheckpoint >= 4000) {
      this.lastCheckpoint = Date.now();
      hooks.checkpoint?.();
    }
  }

  stop() {
    this.clock.stop();
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    this.running = false;
  }
}
