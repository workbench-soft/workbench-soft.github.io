import { bodies, PARTS, type Blueprint, type Body } from '../src/shared/machine.ts';
import { reached } from '../src/shared/machine-levels.ts';
import { step } from '../src/shared/machine-physics.ts';
import { contacted } from '../src/shared/machine-contacts.ts';
import { activeSignals } from '../src/shared/machine-signals.ts';
import { completedGoals } from '../src/shared/machine-objectives.ts';

export class MachineSimulation {
  live: Body[] = [];
  running = false;
  won = false;
  private timer: ReturnType<typeof setInterval> | null = null;
  private frame = 0;
  private started = 0;

  get outcome() {
    return { won: this.won, progress: completedGoals(this.live), signals: activeSignals(this.live) };
  }

  reset(design: Blueprint) {
    this.stop();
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
    this.running = true;
    this.started = Date.now();
    this.timer = setInterval(() => {
      if (Date.now() - this.started > 120000 || !hooks.hasPeers()) {
        this.stop();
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
        live: this.live
          .filter((b) => !PARTS[b.kind].fixed || PARTS[b.kind].motor !== undefined)
          .map((b) => [b.id, Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10, Math.round(b.a * 1000) / 1000]),
      });
    }, 1000 / 15);
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
    this.running = false;
  }
}
