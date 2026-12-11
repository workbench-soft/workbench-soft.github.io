import { describe, expect, it } from 'vitest';
import { bodies, type Part } from './machine.ts';
import { step } from './machine-physics.ts';

const at = (id: string, kind: Part['kind'], x: number, y: number, extra: Partial<Part> = {}): Part => ({
  id,
  kind,
  x,
  y,
  a: 0,
  ...extra,
});
function moved(parts: Part[], id: string, ticks = 90) {
  const items = bodies({ parts, links: [] });
  const start = items.find((part) => part.id === id)!;
  const [x0, y0] = [start.x, start.y];
  for (let tick = 0; tick < ticks; tick++) step(items, []);
  const end = items.find((part) => part.id === id)!;
  return { dx: end.x - x0, dy: end.y - y0 };
}
const belt = (extra: Partial<Part> = {}) => at('belt', 'conveyor', 400, 300, extra);
// A balloon floats up against the underside of the belt.
const under = at('balloon', 'balloon', 400, 340);

describe('G07 conveyor loop', () => {
  it('carries a crate forward on top and returns a balloon pressed underneath', () => {
    expect(moved([belt(), at('crate', 'crate', 400, 270)], 'crate').dx).toBeGreaterThan(10);
    expect(moved([belt(), under], 'balloon').dx).toBeLessThan(-10);
  });

  it('turns the whole loop round on a reverse or mirrored conveyor', () => {
    expect(moved([at('belt', 'reverseBelt', 400, 300), under], 'balloon').dx).toBeGreaterThan(10);
    expect(moved([belt({ flip: true }), under], 'balloon').dx).toBeGreaterThan(10);
  });

  it('keeps its turning sense when turned upside down, as a loop does', () => {
    const flipped = belt({ a: Math.PI });
    expect(moved([flipped, at('crate', 'crate', 400, 270)], 'crate').dx).toBeGreaterThan(10);
    expect(moved([flipped, under], 'balloon').dx).toBeLessThan(-10);
  });

  it('stands still without power', () => {
    expect(moved([at('belt', 'switchedBelt', 400, 300), under], 'balloon').dx).toBeCloseTo(0, 0);
  });
});
