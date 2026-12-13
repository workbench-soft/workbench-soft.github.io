import { describe, expect, it } from 'vitest';
import type { CuratedMission } from '../machine-curated-types.ts';
import { compileTunnel } from '../machine-tunnel.ts';
import type { Part } from '../machine.ts';
import { pose, rampUnder } from '../spatial-missions/geometry.ts';
import { seated } from './geometry.ts';
import { WALLED3D_MISSIONS } from './missions.ts';
import { outcome } from './outcome.ts';

const [hill, niche, fork, window, gates, door, sorter, economy] = WALLED3D_MISSIONS;
const D = Math.PI / 180;
/** The reference with its first part moved or turned. */
const first = (mission: CuratedMission, change: Partial<Part>) =>
  mission.solution.map((part, index) => (index ? part : { ...part, ...change }));
const yawed = (mission: CuratedMission, yaw: number) => first(mission, { q: pose(yaw * D, 15 * D) });

describe('W17 CH05 spatial missions refuse or lose each bypass', () => {
  it('Hill tunnel: a straight ramp misses the shaft', async () => {
    expect(await outcome(hill, yawed(hill, 0))).toBe('lost');
  });

  it('Ceiling fan niche: the niche past the hill loses and a free fan is refused', async () => {
    const far = compileTunnel(niche.level.tunnels![0], true).sockets[1];
    expect(await outcome(niche, [seated('solution-fan', 'fan', far)])).toBe('lost');
    expect(await outcome(niche, first(niche, { x: 400, y: 200, z: 120 }))).toBe('refused');
  });

  it('Fork in the deep: the left shaft ends on spikes and a ramp outside the box is refused', async () => {
    expect(await outcome(fork, yawed(fork, 180))).toBe('lost');
    expect(await outcome(fork, first(fork, { x: 700 }))).toBe('refused');
  });

  it('Window wall: a ramp behind the wall is refused and a high one stalls under the lintel', async () => {
    expect(await outcome(window, first(window, { z: -300 }))).toBe('refused');
    expect(await outcome(window, first(window, { y: window.solution[0].y - 30 }))).toBe('lost');
  });

  it('Two-plane gates: a low ramp reaches the cup but skips the flat gate', async () => {
    expect(await outcome(gates, [rampUnder('low', 440, 560, 0, 60 * D, 10 * D)])).toBe('lost');
    expect(await outcome(gates, yawed(gates, -90))).toBe('lost');
  });

  it('Weighted door: a weight sent toward the camera leaves the door shut', async () => {
    expect(await outcome(door, yawed(door, -90))).toBe('lost');
  });

  it('Ball sorter: swapped turns send each ball to the wrong cup', async () => {
    const [brass, steel] = sorter.solution;
    expect(
      await outcome(sorter, [
        { ...brass, q: steel.q },
        { ...steel, q: brass.q },
      ]),
    ).toBe('lost');
    expect(sorter.level.completion).toBe('accumulate');
  });

  it('One turn saves two: two ramps in an L-turn also win, but par stays one ramp', async () => {
    const alternative = [
      rampUnder('solution-ramp-1', 180, 300, 160, 0, 15 * D),
      rampUnder('solution-ramp-2', 380, 440, 160, 110 * D, 15 * D),
    ];
    expect(await outcome(economy, alternative)).toBe('won');
    expect([economy.level.budget, economy.level.inventory, economy.solution.length]).toEqual([3, { ramp: 3 }, 1]);
  });
});
