import { afterEach, describe, expect, it, vi } from 'vitest';
import * as lifecycle from './machine-run-lifecycle.ts';
import { LIMIT, type Blueprint } from './machine.ts';
import { MAX_RUN_TICKS } from './machine-checkpoint.ts';
import { buildReplayIndex, REPLAY_INDEX_BYTES } from './machine-replay-index.ts';
import { replayFixture } from './machine-replay-fixture.ts';

afterEach(() => vi.restoreAllMocks());
describe('replay preparation limits', () => {
  it('checks cancellation before creating a world and after the final yielded tick', async () => {
    const replay = await replayFixture(1),
      create = vi.spyOn(lifecycle, 'createRun');
    await expect(buildReplayIndex(replay, { cancelled: () => true })).rejects.toThrow('cancelled');
    expect(create).not.toHaveBeenCalled();
    let now = 0,
      cancelled = false;
    vi.spyOn(performance, 'now').mockImplementation(() => (now += 9));
    const advance = vi.spyOn(lifecycle, 'advanceRun');
    await expect(
      buildReplayIndex(replay, {
        cancelled: () => cancelled,
        yield: async () => {
          cancelled = true;
        },
      }),
    ).rejects.toThrow('cancelled');
    expect(advance).toHaveBeenCalledTimes(1);
  });
  it('rejects a nonfinite or Float32-overflowing initial pose and an unsampled invalid tick', async () => {
    const replay = await replayFixture(),
      create = lifecycle.createRun;
    for (const invalid of [NaN, Infinity, 1e100]) {
      vi.spyOn(lifecycle, 'createRun').mockImplementationOnce((design) => {
        const live = create(design);
        live[0].vx = invalid;
        return live;
      });
      await expect(buildReplayIndex(replay)).rejects.toThrow('invalid pose');
    }
    const advance = vi.spyOn(lifecycle, 'advanceRun').mockImplementation((live) => {
      if (advance.mock.calls.length === 2) live[0].vy = NaN;
      return false;
    });
    await expect(buildReplayIndex(replay)).rejects.toThrow('invalid pose');
    expect(advance).toHaveBeenCalledTimes(2);
  });
  it('bounds all transferred buffers for the maximum accepted part count and completed tick', async () => {
    const design: Blueprint = {
      parts: Array.from({ length: LIMIT }, (_, i) => ({
        id: 'part-' + i,
        kind: 'beam',
        x: (i % 20) * 200,
        y: Math.floor(i / 20) * 100,
        a: 0,
      })),
      links: [],
    };
    // Isolate allocation and fixed-tick scheduling; actual physics is compared in the deterministic suite.
    vi.spyOn(lifecycle, 'advanceRun').mockReturnValue(false);
    vi.spyOn(performance, 'now').mockReturnValue(0);
    const index = await buildReplayIndex(await replayFixture(MAX_RUN_TICKS, [], design));
    expect(index.frames).toBe(1801);
    expect(index.ticks[index.frames - 1]).toBe(MAX_RUN_TICKS);
    expect(index.parts).toBe(LIMIT);
    expect(index.signals.length).toBe(index.frames * LIMIT);
    expect(index.ticks.byteLength + index.poses.byteLength + index.signals.byteLength).toBeLessThan(REPLAY_INDEX_BYTES);
    expect(lifecycle.advanceRun).toHaveBeenCalledTimes(MAX_RUN_TICKS);
  });
});
