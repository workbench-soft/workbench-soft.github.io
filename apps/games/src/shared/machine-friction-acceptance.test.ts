import { describe, expect, it } from 'vitest';
import { bodies, type Kind } from './machine.ts';
import { step } from './machine-physics.ts';

function slide(surface: Kind) {
  const live = bodies({
    parts: [
      { id: 'payload', kind: 'crate', x: 330, y: 268, a: 0 },
      { id: 'surface', kind: surface, x: 400, y: 300, a: 0 },
    ],
    links: [],
  });
  live[0].vx = 120;
  for (let tick = 0; tick < 24; tick++) step(live, []);
  return live[0];
}

describe('W02 M02 friction acceptance', () => {
  it('slows a sliding payload on grip more than on ice', () => {
    const ice = slide('ice');
    const grip = slide('grip');
    expect(ice.x).toBeGreaterThan(grip.x + 5);
    expect(Math.abs(ice.vx)).toBeGreaterThan(Math.abs(grip.vx) + 20);
    expect(Number.isFinite(grip.vx)).toBe(true);
  });
});
