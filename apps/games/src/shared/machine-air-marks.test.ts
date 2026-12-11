import { describe, expect, it } from 'vitest';
import { FrameSender } from '../../worker/machine-frame-sender.ts';
import { bodies, type Body, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { blowingParts } from './machine-air-marks.ts';
import { bindWorldConditions } from './machine-world-conditions.ts';

const at = (id: string, kind: Part['kind'], x: number, y = 380, a = 0): Part => ({ id, kind, x, y, a });
const outcome = { won: false, progress: [], signals: [] };

function start(parts: Part[], airDensity?: number) {
  const items = bodies({ parts, links: [] });
  bindWorldConditions(items, airDensity === undefined ? undefined : { airDensity });
  return items;
}

function run(parts: Part[], ticks: number, airDensity?: number, each?: (items: Body[]) => void) {
  const items = start(parts, airDensity);
  for (let tick = 0; tick < ticks; tick++) {
    step(items, []);
    each?.(items);
  }
  return items;
}
const ball = (items: Body[]) => items.find((part) => part.id === 'ball')!;

describe('G09 fans in dense air and the bellows jet (#1637)', () => {
  const fan = at('fan', 'gentleFan', 300, 400, -Math.PI / 2);
  const rubber = at('ball', 'rubber', 300, 360);

  it('scales a fan by the air density and leaves it unchanged at 1', () => {
    const normal = ball(run([fan, rubber], 40));
    expect(ball(run([fan, rubber], 40, 1)).y).toBe(normal.y);
    expect(ball(run([fan, rubber], 40, 2)).y).toBeLessThan(normal.y - 5);
    // No air, no lift: the ball stays on the fan.
    expect(ball(run([fan, rubber], 40, 0)).y).toBeGreaterThan(normal.y + 5);
  });

  it('lists a bellows in the frame air while it puffs, and only then', () => {
    const parts = [at('ball', 'steel', 200, 100), at('bellows', 'bellows', 200)];
    const seen = new Set<string>();
    run(parts, 200, undefined, (items) => blowingParts(items).forEach((id) => seen.add(id)));
    expect([...seen]).toEqual(['bellows']);
    const idle = run(parts.slice(1), 200);
    expect(blowingParts(idle)).toEqual([]);
  });

  it('sends the air list in a run frame', () => {
    const items = start([at('bellows', 'bellows', 200)]);
    const frames: unknown[] = [];
    const sender = new FrameSender();
    sender.send(items, { ...outcome, air: ['bellows'] }, (value) => frames.push(value), 0);
    sender.send(items, outcome, (value) => frames.push(value), 10_000);
    expect(frames.map((frame) => (frame as { air?: string[] }).air)).toEqual([['bellows'], undefined]);
  });
});
