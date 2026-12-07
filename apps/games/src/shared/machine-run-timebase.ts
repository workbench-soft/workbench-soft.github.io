import { MAX_RUN_TICKS, RUN_BUDGET_MS } from './machine-checkpoint.ts';
import { isRunSpeed, type RunSpeed } from './machine-run-control-command.ts';

export const TICK_DEMAND = 4_000_000;
export const MAX_STEPS_PER_FRAME = 8;
export const OVERLOAD_PENDING_TICKS = 60;
// Whole milliseconds keep server, browser and fake-clock scheduling identical.
export const RUN_CALLBACK_MS = 33;
export const RUN_FRAME_CALLBACKS = 2;
export const OVERLOAD_CALLBACKS = 30;
export type RunTiming = { speed: RunSpeed; elapsedUs: number; demandUnits: number };

export function validRunTiming(value: unknown, tick: number): value is RunTiming {
  if (!value || typeof value !== 'object') return false;
  const t = value as RunTiming;
  return (
    isRunSpeed(t.speed) &&
    Number.isSafeInteger(t.elapsedUs) &&
    t.elapsedUs >= 0 &&
    t.elapsedUs <= RUN_BUDGET_MS * 1000 &&
    Number.isSafeInteger(t.demandUnits) &&
    t.demandUnits >= tick * TICK_DEMAND &&
    t.demandUnits <= MAX_RUN_TICKS * TICK_DEMAND
  );
}

// Integer demand retains partial ticks and debt across speed changes and manual steps.
export class RunTimebase {
  runId?: string;
  tick = 0;
  speed: RunSpeed = 1;
  protected elapsedUs = 0;
  protected demandUnits = 0;
  private overloadFrames = 0;

  prepare() {
    this.runId ??= crypto.randomUUID();
  }
  get elapsedMs() {
    return Math.floor(this.elapsedUs / 1000);
  }
  get expired() {
    return this.elapsedUs >= RUN_BUDGET_MS * 1000 || this.tick >= MAX_RUN_TICKS;
  }
  get pendingSteps() {
    return Math.max(0, Math.floor(this.demandUnits / TICK_DEMAND) - this.tick);
  }
  get availableSteps() {
    return Math.min(MAX_STEPS_PER_FRAME, this.pendingSteps);
  }
  timing(): RunTiming {
    return { speed: this.speed, elapsedUs: this.elapsedUs, demandUnits: this.demandUnits };
  }

  accrue(milliseconds: number) {
    if (!Number.isFinite(milliseconds)) return;
    const us = Math.min(RUN_BUDGET_MS * 1000 - this.elapsedUs, Math.max(0, Math.round(milliseconds * 1000)));
    this.elapsedUs += us;
    this.demandUnits = Math.min(MAX_RUN_TICKS * TICK_DEMAND, this.demandUnits + us * 60 * this.speed * 4);
  }
  manualStep() {
    if (this.expired) return false;
    this.prepare();
    this.tick++;
    this.demandUnits = Math.min(MAX_RUN_TICKS * TICK_DEMAND, this.demandUnits + TICK_DEMAND);
    return true;
  }
  isOverloaded() {
    this.overloadFrames = this.pendingSteps >= OVERLOAD_PENDING_TICKS ? this.overloadFrames + 1 : 0;
    return this.overloadFrames >= OVERLOAD_CALLBACKS;
  }
  resumed() {
    this.overloadFrames = 0;
  }
  reset() {
    this.runId = undefined;
    this.tick = this.elapsedUs = this.demandUnits = this.overloadFrames = 0;
    this.speed = 1;
  }
  restore(runId: string | undefined, tick: number, elapsedMs: number, timing?: RunTiming) {
    this.runId = runId;
    this.tick = tick;
    this.speed = timing?.speed ?? 1;
    this.elapsedUs = timing?.elapsedUs ?? elapsedMs * 1000;
    this.demandUnits = timing?.demandUnits ?? Math.max(tick * TICK_DEMAND, this.elapsedUs * 240);
    this.overloadFrames = 0;
  }
}
