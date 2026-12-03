import type { Blueprint, Body } from '../src/shared/machine.ts';
import { advanceRun, createRun } from '../src/shared/machine-run-lifecycle.ts';
import type { RunCheckpoint } from '../src/shared/machine-checkpoint.ts';
import { activeSignals } from '../src/shared/machine-signals.ts';
import type { MachinePhase } from '../src/shared/machine-phase.ts';
import { FrameSender } from './machine-frame-sender.ts';
import { completedGoals } from '../src/shared/machine-objectives.ts';
import { RunClock } from './machine-run-clock.ts';
import { RunMetrics } from './machine-run-metrics.ts';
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
  private readonly frames = new FrameSender();
  private readonly metrics = new RunMetrics();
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
    this.metrics.start();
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
    if (this.clock.overloaded()) {
      console.warn('KINETIC_RUN_OVERLOAD', { pendingTicks: this.clock.pendingSteps });
      this.stop();
      hooks.broadcast({
        t: 'notice',
        message: 'Simulation paused due to server overload. Resume or simplify the machine.',
      });
      hooks.changed();
      return;
    }
    const pending = this.clock.pendingSteps;
    const steps = this.clock.stepsForFrame();
    for (let i = 0; i < steps; i++) {
      this.clock.tick++;
      const start = performance.now();
      const won = advanceRun(this.live, design, level);
      this.metrics.tick(performance.now() - start);
      if (won) {
        this.won = true;
        this.stop();
        hooks.victory();
        return;
      }
    }
    this.frames.send(this.live, this.outcome, hooks.broadcast);
    this.metrics.frame(pending, this.frames.lastPayloadBytes);
    if (Date.now() - this.lastCheckpoint >= 4000) {
      this.lastCheckpoint = Date.now();
      hooks.checkpoint?.();
    }
  }
  stop() {
    this.metrics.flush('stop');
    this.clock.stop();
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    this.running = false;
  }
}
