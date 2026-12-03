import { MAX_RUN_TICKS, RUN_BUDGET_MS } from '../src/shared/machine-checkpoint.ts';

export class RunClock {
  runId?: string;
  tick = 0;
  private elapsed = 0;
  private started?: number;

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

  start() {
    this.prepare();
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
  }

  restore(runId: string, tick: number, elapsedMs: number) {
    this.started = undefined;
    this.runId = runId;
    this.tick = tick;
    this.elapsed = elapsedMs;
  }
}
