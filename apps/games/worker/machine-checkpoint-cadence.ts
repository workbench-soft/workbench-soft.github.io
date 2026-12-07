// Request a checkpoint after four active or simulated seconds, leaving headroom
// for scheduling and durable storage latency before the five-second target.
export const CHECKPOINT_ACTIVE_MS = 4000;
export const CHECKPOINT_TICKS = 240;

type Position = { tick: number; elapsedMs: number };

export class CheckpointCadence {
  private tick = 0;
  private elapsedMs = 0;

  begin(position: Position) {
    this.tick = position.tick;
    this.elapsedMs = position.elapsedMs;
  }

  request(position: Position, checkpoint?: () => boolean | void) {
    if (!checkpoint) return;
    const tick = position.tick;
    const elapsedMs = position.elapsedMs;
    if (tick - this.tick < CHECKPOINT_TICKS && elapsedMs - this.elapsedMs < CHECKPOINT_ACTIVE_MS) return;
    // A coalesced request must not postpone the next opportunity to save.
    if (checkpoint() === false) return;
    this.begin({ tick, elapsedMs });
  }
}
