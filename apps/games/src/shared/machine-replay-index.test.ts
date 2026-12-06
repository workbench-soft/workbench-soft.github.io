import { describe, expect, it } from 'vitest';
import { buildReplayIndex } from './machine-replay-index.ts';
import { replayFramePair, replayPose, replaySignal } from './machine-replay-seek.ts';
import { replayRun } from './machine-replay.ts';
import { replayFixture, replayFinish } from './machine-replay-fixture.ts';

describe('deterministic fixed tick replay index', () => {
  it('reproduces physics and ordered inputs, preserving historical signal causality at each sample', async () => {
    const events = [
      { tick: 4, partId: 'source', on: true },
      { tick: 4, partId: 'source', on: false },
      { tick: 4, partId: 'source', on: true },
      { tick: 12, partId: 'source', on: false },
    ];
    const replay = await replayFixture(16, events),
      before = structuredClone(replay);
    const index = await buildReplayIndex(replay),
      repeated = await buildReplayIndex(replay);
    expect(index).toEqual(repeated);
    expect(Array.from(index.ticks)).toEqual([0, 4, 8, 12, 16]);
    for (const tick of index.ticks) {
      const expected = replayRun(
        replay.blueprint.design,
        -1,
        tick,
        events.filter((event) => event.tick <= tick),
      );
      for (const [part, body] of expected.entries()) {
        const { x, y, a, vx, vy, spin } = body;
        const pose = Object.fromEntries(
          Object.entries({ x, y, a, vx, vy, spin }).map(([key, value]) => [key, Math.fround(value)]),
        );
        expect(replayPose(index, part, replayFramePair(index, tick))).toEqual(pose);
      }
    }
    expect(Array.from(index.ticks, (tick) => replaySignal(index, 0, replayFramePair(index, tick)))).toEqual([
      false,
      false,
      true,
      true,
      false,
    ]);
    expect(Array.from(index.ticks, (tick) => replaySignal(index, 1, replayFramePair(index, tick)))).toEqual([
      false,
      false,
      false,
      true,
      false,
    ]);
    expect(Array.from(index.ticks, (_, frame) => index.signals[frame * index.parts])).toEqual([0, 2, 3, 1, 0]);
    const switchAt = (tick: number) => !!(index.signals[replayFramePair(index, tick).left * index.parts] & 2);
    expect([switchAt(3.9), switchAt(4), switchAt(11.9), switchAt(12)]).toEqual([false, true, true, false]);
    expect(replaySignal(index, 0, replayFramePair(index, 7.9))).toBe(false);
    expect(replaySignal(index, 0, replayFramePair(index, 8))).toBe(true);
    expect(replay).toEqual(before);
  });
  it('includes an exact off-cadence final pose and clamps finite seeks without advancing physics', async () => {
    const index = await buildReplayIndex(await replayFixture(10));
    const before = structuredClone(index);
    expect(Array.from(index.ticks)).toEqual([0, 4, 8, 10]);
    expect(replayFramePair(index, -10)).toMatchObject({ tick: 0, left: 0, fraction: 0 });
    expect(replayFramePair(index, 999)).toMatchObject({ tick: 10, left: 3, right: 3, fraction: 0 });
    const low = replayPose(index, 2, replayFramePair(index, 8)),
      high = replayPose(index, 2, replayFramePair(index, 10));
    expect(replayPose(index, 2, replayFramePair(index, 9)).y).toBe((low.y + high.y) / 2);
    for (const invalid of [NaN, Infinity, -Infinity])
      expect(() => replayFramePair(index, invalid)).toThrow('valid replay position');
    for (const part of [-1, 0.5, index.parts]) {
      expect(() => replayPose(index, part, replayFramePair(index, 0))).toThrow('Unknown replay part');
      expect(() => replaySignal(index, part, replayFramePair(index, 0))).toThrow('Unknown replay part');
    }
    expect(index).toEqual(before);
  });
  it('verifies the winning result at exactly the recorded final physics tick', async () => {
    expect((await buildReplayIndex(await replayFixture(1, [], replayFinish, 0, true))).won).toBe(true);
    await expect(buildReplayIndex(await replayFixture(2, [], replayFinish, 0, true))).rejects.toThrow(
      'unexpected result',
    );
    await expect(buildReplayIndex(await replayFixture(1, [], replayFinish, 0))).rejects.toThrow('unexpected result');
    const falseWin = await replayFixture();
    falseWin.checkpoint.phase = 'victory';
    await expect(buildReplayIndex(falseWin)).rejects.toThrow('could not be reproduced');
  });
});
