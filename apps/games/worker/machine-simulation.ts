import { bodies, type Blueprint, type Body } from '../src/shared/machine.ts';
import { reached } from '../src/shared/machine-levels.ts';
import { step } from '../src/shared/machine-physics.ts';
import { contacted } from '../src/shared/machine-contacts.ts';
import { activeSignals } from '../src/shared/machine-signals.ts';
import { drainImpact } from '../src/shared/machine-impacts.ts';
import type { MachinePhase } from '../src/shared/machine-phase.ts';
import { framePoses } from './machine-frame.ts';
import { completedGoals } from '../src/shared/machine-objectives.ts';

const RUN_LIMIT_MS = 120_000;
const TIMEOUT_NOTICE = {
  t: 'notice',
  message: 'Time limit reached. Reset the machine or edit your design to try again.',
};

export class MachineSimulation {
  live: Body[] = [];
  running = false;
  won = false;
  private timer: ReturnType<typeof setInterval> | null = null;
  private frame = 0;
  private started = 0;
  private elapsed = 0;
  private hasRun = false;

  get phase(): MachinePhase {
    if (this.won) return 'victory';
    if (this.running) return 'running';
    if (this.elapsed >= RUN_LIMIT_MS) return 'timeout';
    return this.hasRun ? 'paused' : 'edit';
  }

  get outcome() {
    return { won: this.won, progress: completedGoals(this.live), signals: activeSignals(this.live) };
  }

  reset(design: Blueprint) {
    this.stop();
    this.elapsed = 0;
    this.hasRun = false;
    this.live = bodies(design);
    this.won = false;
  }

  play(
    design: Blueprint,
    level: number,
    hooks: {
      hasPeers: () => boolean;
      broadcast: (value: unknown) => void;
      changed: () => void;
      victory: () => void;
    },
  ) {
    if (this.running) return;
    if (this.elapsed >= RUN_LIMIT_MS) {
      hooks.broadcast(TIMEOUT_NOTICE);
      return;
    }
    this.running = true;
    this.hasRun = true;
    this.started = Date.now();
    this.timer = setInterval(() => {
      if (!hooks.hasPeers() || this.elapsed + Math.max(0, Date.now() - this.started) >= RUN_LIMIT_MS) {
        this.stop();
        if (this.elapsed >= RUN_LIMIT_MS) hooks.broadcast(TIMEOUT_NOTICE);
        hooks.changed();
        return;
      }
      // Fixed simulation step, independent of client frame rate. Send only transforms, at 15 Hz.
      for (let i = 0; i < 4; i++) {
        step(this.live, design.links);
        if (reached(level, this.live, (id, kind) => contacted(this.live, id, kind))) {
          this.won = true;
          this.stop();
          hooks.victory();
          hooks.changed();
          return;
        }
      }
      hooks.broadcast({
        t: 'frame',
        frame: ++this.frame,
        progress: completedGoals(this.live),
        signals: activeSignals(this.live),
        impact: drainImpact(this.live),
        live: framePoses(this.live),
      });
    }, 1000 / 15);
  }

  stop() {
    if (this.running) this.elapsed = Math.min(RUN_LIMIT_MS, this.elapsed + Math.max(0, Date.now() - this.started));
    clearInterval(this.timer);
    this.timer = null;
    this.running = false;
  }
}
