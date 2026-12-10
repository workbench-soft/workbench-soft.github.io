import { describe, expect, it } from 'vitest';
import { bodies, type Link, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { physicalSpecError } from './machine-physical-parameters.ts';
import { NAIL_PARTS } from './machine-nail-catalog.ts';
import { localRopeEnd, ropeEnd } from './machine-rope-ends.ts';
import { makeRope } from './machine-rope-rules.ts';

const at = (id: string, kind: Part['kind'], x: number, y: number, extra: Partial<Part> = {}): Part => ({
  id,
  kind,
  x,
  y,
  a: 0,
  ...extra,
});
function run(parts: Part[], ticks: number, links: Link[] = []) {
  const items = bodies({ parts, links });
  for (let tick = 0; tick < ticks; tick++) step(items, links);
  return items;
}
const find = (items: ReturnType<typeof bodies>, id: string) => items.find((item) => item.id === id)!;

describe('W18 G05 nails, planks and loose wheels', () => {
  it('keeps each new part inside the physical bounds', () => {
    for (const spec of Object.values(NAIL_PARTS)) expect(physicalSpecError(spec)).toBeUndefined();
  });

  it('pins a plank where the nail is and lets it turn', () => {
    expect(find(run([at('plank', 'plank', 400, 250)], 60), 'plank').y).toBeGreaterThan(300);
    const pinned = run([at('plank', 'plank', 400, 250), at('nail', 'nail', 340, 250)], 120);
    const plank = find(pinned, 'plank');
    // The nail point stays put while the long side swings down.
    expect(Math.hypot(plank.x - 340, plank.y - 250)).toBeCloseTo(60, 0);
    expect(Math.abs(plank.a)).toBeGreaterThan(0.3);
  });

  it('spins a nailed loose wheel in place when a ball hits its edge', () => {
    const items = run(
      [at('wheel', 'looseWheel', 400, 260), at('nail', 'nail', 400, 260), at('ball', 'ball', 440, 120)],
      90,
    );
    const wheel = find(items, 'wheel');
    expect(Math.hypot(wheel.x - 400, wheel.y - 260)).toBeLessThan(1);
    expect(Math.abs(wheel.a)).toBeGreaterThan(0.3);
    expect(find(items, 'ball').x).toBeGreaterThan(460);
  });

  it('holds one part per nail', () => {
    const items = run(
      [at('first', 'plank', 400, 250), at('second', 'plank', 400, 250), at('nail', 'nail', 400, 250)],
      60,
    );
    expect(find(items, 'first').y).toBeCloseTo(250, 0);
    expect(find(items, 'second').y).toBeGreaterThan(280);
  });

  it('ties a rope to the nearer end of a plank or seesaw', () => {
    const plank = at('plank', 'plank', 400, 300, { size: 300 });
    const anchor = at('anchor', 'ropeAnchor', 560, 200);
    expect(localRopeEnd(plank, anchor)).toEqual({ x: 150, y: 0 });
    expect(ropeEnd(plank, at('left', 'ropeAnchor', 200, 200))).toEqual({ x: 250, y: 300 });
    expect(ropeEnd(anchor, plank)).toEqual({ x: 560, y: 200 });
    const seesaw = at('seesaw', 'seesaw', 400, 300);
    expect(makeRope(anchor, seesaw, [], 2, 'rope')?.to).toBe('seesaw');
    expect(localRopeEnd(seesaw, anchor).x).toBe(115);
  });

  it('holds a plank up by its rope end', () => {
    const parts = [at('plank', 'plank', 400, 300), at('nail', 'nail', 306, 300), at('anchor', 'ropeAnchor', 500, 220)];
    const rope = makeRope(parts[2], parts[0], [], 1, 'rope')!;
    const items = run(parts, 120, [rope]);
    const end = ropeEnd(find(items, 'plank'), parts[2]);
    expect(Math.hypot(end.x - 500, end.y - 220)).toBeLessThan(rope.length + 2);
    expect(find(items, 'plank').a).toBeLessThan(0.6);
  });
});
