import { describe, expect, it, vi } from 'vitest';
import { CheckpointCadence, CHECKPOINT_ACTIVE_MS, CHECKPOINT_TICKS } from './machine-checkpoint-cadence.ts';

describe('Kinetic checkpoint cadence', () => {
  it('checkpoints accelerated simulation before the wall-time interval', () => {
    const cadence = new CheckpointCadence();
    const checkpoint = vi.fn<() => boolean>().mockReturnValue(true);
    cadence.begin({ tick: 0, elapsedMs: 0 });
    cadence.request({ tick: CHECKPOINT_TICKS - 1, elapsedMs: 1999 }, checkpoint);
    expect(checkpoint).not.toHaveBeenCalled();
    cadence.request({ tick: CHECKPOINT_TICKS, elapsedMs: 2000 }, checkpoint);
    expect(checkpoint).toHaveBeenCalledOnce();
    cadence.request({ tick: CHECKPOINT_TICKS * 2, elapsedMs: 4000 }, checkpoint);
    expect(checkpoint).toHaveBeenCalledTimes(2);
  });

  it('preserves remaining active time even when physics advances slowly', () => {
    const cadence = new CheckpointCadence();
    const checkpoint = vi.fn<() => boolean>().mockReturnValue(true);
    cadence.begin({ tick: 100, elapsedMs: 10000 });
    cadence.request({ tick: 159, elapsedMs: 10000 + CHECKPOINT_ACTIVE_MS - 1 }, checkpoint);
    expect(checkpoint).not.toHaveBeenCalled();
    cadence.request({ tick: 160, elapsedMs: 10000 + CHECKPOINT_ACTIVE_MS }, checkpoint);
    expect(checkpoint).toHaveBeenCalledOnce();
  });

  it('does not defer a due checkpoint when a previous write is still queued', () => {
    const cadence = new CheckpointCadence();
    const checkpoint = vi.fn<() => boolean>().mockReturnValueOnce(false).mockReturnValue(true);
    cadence.begin({ tick: 0, elapsedMs: 0 });
    cadence.request({ tick: 240, elapsedMs: 2000 }, checkpoint);
    cadence.request({ tick: 248, elapsedMs: 2067 }, checkpoint);
    expect(checkpoint).toHaveBeenCalledTimes(2);
    cadence.request({ tick: 249, elapsedMs: 2075 }, checkpoint);
    expect(checkpoint).toHaveBeenCalledTimes(2);
  });

  it('starts a fresh interval from a committed pause/resume position', () => {
    const cadence = new CheckpointCadence();
    const checkpoint = vi.fn<() => void>();
    cadence.begin({ tick: 540, elapsedMs: 8000 });
    cadence.request({ tick: 550, elapsedMs: 8100 }, checkpoint);
    expect(checkpoint).not.toHaveBeenCalled();
    cadence.begin({ tick: 550, elapsedMs: 8100 });
    cadence.request({ tick: 790, elapsedMs: 10100 }, checkpoint);
    expect(checkpoint).toHaveBeenCalledOnce();
  });
});
