import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';

describe('W03 linear conversion', () => {
  it('reverses at both ends and honours the configured stroke on replay', () => {
    const design = {
      parts: [{ ...part('pusher', 'cyclingPusher', 300, 300), slideTravel: 46, slideSpeed: 100 }],
      links: [],
    };
    function run() {
      const live = bodies(design);
      return Array.from({ length: 180 }, () => {
        step(live, []);
        return live[0].x - 300;
      });
    }
    const positions = run();
    expect(Math.min(...positions)).toBeGreaterThan(-1);
    expect(Math.max(...positions)).toBeLessThan(47);
    expect(positions[28]).toBeGreaterThan(44);
    expect(positions[55]).toBeLessThan(4);
    expect(positions[82]).toBeGreaterThan(40);
    expect(run()).toEqual(positions);
  });

  it('lifts a free follower through cam contact and lets gravity restore it', () => {
    const live = bodies({
      parts: [part('cam', 'camDrive', 480, 365), part('follower', 'camFollower', 480, 323, -Math.PI / 2)],
      links: [],
    });
    const positions = Array.from({ length: 450 }, () => {
      step(live, []);
      return live[1].y;
    });
    expect(Math.min(...positions)).toBeLessThan(305);
    expect(Math.max(...positions)).toBeLessThanOrEqual(323.3);
    expect(positions.slice(180, 340).some((position) => position > 322)).toBe(true);
  });
});
