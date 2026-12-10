// Each periodic checkpoint writes Durable Object rows from the account's shared daily quota.
// A room gets about 30 minutes of 4-second checkpoints a UTC day, then one per 30 seconds.
// Transitions (pause, stop, victory, edits) do not pass through this budget.
export const FAST_CHECKPOINTS_PER_DAY = 450;
export const SLOW_CHECKPOINT_MS = 30_000;
const DAY_MS = 24 * 60 * 60 * 1000;

export class CheckpointBudget {
  private day = -1;
  private used = 0;
  private last = Number.NEGATIVE_INFINITY;

  /** Returns false when the room has spent its fast checkpoints and the slow interval has not passed. */
  take(now: number): boolean {
    const day = Math.floor(now / DAY_MS);
    if (day !== this.day) {
      this.day = day;
      this.used = 0;
    }
    if (this.used >= FAST_CHECKPOINTS_PER_DAY && now - this.last < SLOW_CHECKPOINT_MS) return false;
    this.used++;
    this.last = now;
    return true;
  }
}

// A running room keeps its object in memory, so the budget lives as long as the run.
// An evicted room starts a fresh budget; restarts are bounded by the run budget and sockets.
const budgets = new WeakMap<object, CheckpointBudget>();

export function roomCheckpointBudget(room: object): CheckpointBudget {
  let budget = budgets.get(room);
  if (!budget) budgets.set(room, (budget = new CheckpointBudget()));
  return budget;
}
