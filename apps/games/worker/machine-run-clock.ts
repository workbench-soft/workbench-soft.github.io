import { RunTimebase, MAX_STEPS_PER_FRAME, type RunTiming } from '../src/shared/machine-run-timebase.ts';
export { MAX_STEPS_PER_FRAME } from '../src/shared/machine-run-timebase.ts';

export class RunClock extends RunTimebase {
  private last?: number;
  private lagReported = false;

  private sync() {
    if (this.last === undefined) return;
    const now = Math.max(this.last, Date.now());
    super.accrue(now - this.last);
    this.last = now;
  }
  override get elapsedMs() {
    this.sync();
    return super.elapsedMs;
  }
  override get expired() {
    this.sync();
    return super.expired;
  }
  override get pendingSteps() {
    this.sync();
    return super.pendingSteps;
  }
  override timing() {
    this.sync();
    return super.timing();
  }
  stepsForFrame() {
    const pending = this.pendingSteps;
    if (pending > MAX_STEPS_PER_FRAME && !this.lagReported) {
      this.lagReported = true;
      console.warn('Kinetic simulation catch-up limit reached', { pendingTicks: pending });
    }
    return Math.min(MAX_STEPS_PER_FRAME, pending);
  }
  start() {
    this.prepare();
    if (this.last === undefined) this.resumed();
    this.last ??= Date.now();
  }
  stop() {
    this.sync();
    this.last = undefined;
  }
  override reset() {
    this.last = undefined;
    this.lagReported = false;
    super.reset();
  }
  override restore(runId: string | undefined, tick: number, elapsedMs: number, timing?: RunTiming) {
    this.last = undefined;
    this.lagReported = false;
    super.restore(runId, tick, elapsedMs, timing);
  }
}
