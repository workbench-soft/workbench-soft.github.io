import type { Blueprint, Body } from '../src/shared/machine.ts';
import { createRun } from '../src/shared/machine-run-lifecycle.ts';
import type { SavedRun } from '../src/shared/machine-run-checkpoint.ts';
import { activeSignals } from '../src/shared/machine-signals.ts';
import { RunFrames, runFrameIdentity } from './machine-run-frames.ts';
import { completedGoals } from '../src/shared/machine-objectives.ts';
import { deliveryChecks } from '../src/shared/machine-delivery-checks.ts';
import { RunClock } from './machine-run-clock.ts';
import { RunMetrics } from './machine-run-metrics.ts';
import type { RunHooks } from './machine-run-hooks.ts';
import { TIMEOUT_NOTICE } from './machine-run-notices.ts';
import { simulationPhase, simulationSteps } from './machine-simulation-steps.ts';
import { stopAfterSteps, stopFinishedRun } from './machine-terrain-stop.ts';
import { CheckpointCadence } from './machine-checkpoint-cadence.ts';
import { RUN_CALLBACK_MS, RUN_FRAME_CALLBACKS } from './machine-run-cadence.ts';
import { whenSpaceReady } from './machine-spatial-engine.ts';
export class MachineSimulation {
  live: Body[] = [];
  running = false;
  won = false;
  controlRev = 0;
  recoveryNotice?: string;
  readonly clock = new RunClock();
  private timer: ReturnType<typeof setInterval> | null = null;
  private frameCallbacks = 0;
  private readonly frames = new RunFrames();
  private readonly metrics = new RunMetrics();
  private readonly checkpoints = new CheckpointCadence();

  get phase() {
    return simulationPhase(this);
  }
  get outcome() {
    return {
      won: this.won,
      progress: completedGoals(this.live),
      signals: activeSignals(this.live),
      deliveryChecks: deliveryChecks(this.live),
    };
  }

  reset(design: Blueprint) {
    this.stop();
    this.clock.reset();
    this.live = createRun(design);
    this.won = false;
    this.recoveryNotice = undefined;
  }
  restore(live: Body[], saved: SavedRun) {
    this.stop();
    this.live = live;
    this.clock.restore(saved.runId, saved.tick, saved.elapsedMs, saved.schemaVersion === 2 ? saved.timing : undefined);
    this.won = saved.phase === 'victory';
  }

  publish(hooks: RunHooks) {
    const identity = runFrameIdentity(this.clock, this.controlRev);
    this.frames.paused(this.live, this.outcome, identity, hooks.broadcast, hooks.frameBudget?.());
    hooks.observed?.(true);
  }

  play(design: Blueprint, level: number, hooks: RunHooks) {
    if (this.running) return;
    if (this.clock.expired) return hooks.broadcast(TIMEOUT_NOTICE);
    this.running = true;
    this.recoveryNotice = undefined;
    whenSpaceReady(design, this, hooks, () => this.begin(design, level, hooks));
  }

  // A spatial room loads Rapier first; the clock starts with the first step it can take.
  private begin(design: Blueprint, level: number, hooks: RunHooks) {
    if (!this.running || this.timer !== null) return;
    this.clock.start();
    this.metrics.start(undefined, this.clock.runId);
    this.checkpoints.begin(this.clock);
    this.frameCallbacks = 0;
    this.timer = setInterval(() => this.advance(design, level, hooks), RUN_CALLBACK_MS);
  }

  private advance(design: Blueprint, level: number, hooks: RunHooks) {
    if (stopFinishedRun(this, hooks)) return;
    this.metrics.debt(this.clock.pendingSteps);
    if (simulationSteps(this.live, design, level, this.clock, this.metrics)) {
      this.won = true;
      this.stop();
      hooks.victory();
      return;
    }
    if (stopAfterSteps(this, level, hooks, design)) return;
    if (++this.frameCallbacks % RUN_FRAME_CALLBACKS === 0) {
      const identity = runFrameIdentity(this.clock, this.controlRev);
      this.frames.send(this.live, this.outcome, identity, hooks.broadcast, hooks.frameBudget?.());
      hooks.observed?.();
      this.metrics.frame(this.clock.pendingSteps, this.frames.lastPayloadBytes);
    }
    this.checkpoints.request(this.clock, hooks.checkpoint);
  }
  stop() {
    this.frames.clear();
    this.metrics.flush('stop');
    this.clock.stop();
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    this.running = false;
  }
}
