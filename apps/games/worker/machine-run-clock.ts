import { MAX_RUN_TICKS, RUN_BUDGET_MS } from '../src/shared/machine-checkpoint.ts';

// Four ticks per nominal 15 Hz frame; allow one extra frame of catch-up.
export const MAX_STEPS_PER_FRAME = 8;
export const OVERLOAD_PENDING_TICKS = 60;
export const OVERLOAD_CALLBACKS = 15;

export class RunClock {
  runId?: string;
  tick = 0;
  private elapsed = 0;
  private started?: number;
  private lagReported = false;
  private overloadedFrames = 0;

  prepare() {
    this.runId ??= crypto.randomUUID();
  }

  get elapsedMs() {
    const active = this.started === undefined ? 0 : Math.max(0, Date.now() - this.started);
    return Math.min(RUN_BUDGET_MS, Math.round(this.elapsed + active));
  }

  get expired() {
    return this.elapsedMs >= RUN_BUDGET_MS || this.tick >= MAX_RUN_TICKS;
  }

  get pendingSteps() {
    const target = Math.min(MAX_RUN_TICKS, Math.floor((this.elapsedMs * 60) / 1000));
    return Math.max(0, target - this.tick);
  }

  get availableSteps() {
    return Math.min(MAX_STEPS_PER_FRAME, this.pendingSteps);
  }

  stepsForFrame() {
    const pending = this.pendingSteps;
    if (pending > MAX_STEPS_PER_FRAME && !this.lagReported) {
      this.lagReported = true;
      console.warn('Kinetic simulation catch-up limit reached', { pendingTicks: pending });
    }
    return Math.min(MAX_STEPS_PER_FRAME, pending);
  }

  // A sustained backlog is a diagnostic pause, never a skipped physics tick.
  overloaded() {
    this.overloadedFrames = this.pendingSteps >= OVERLOAD_PENDING_TICKS ? this.overloadedFrames + 1 : 0;
    return this.overloadedFrames >= OVERLOAD_CALLBACKS;
  }

  start() {
    this.prepare();
    if (this.started === undefined) this.overloadedFrames = 0;
    this.started ??= Date.now();
  }

  stop() {
    this.elapsed = this.elapsedMs;
    this.started = undefined;
  }

  reset() {
    this.started = undefined;
    this.elapsed = 0;
    this.tick = 0;
    this.runId = undefined;
    this.lagReported = false;
    this.overloadedFrames = 0;
  }

  restore(runId: string, tick: number, elapsedMs: number) {
    this.started = undefined;
    this.runId = runId;
    this.tick = tick;
    this.elapsed = elapsedMs;
    this.overloadedFrames = 0;
    this.lagReported = false;
  }
}
