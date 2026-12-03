import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';

function fixture(): Blueprint {
  const design: Blueprint = {
    parts: [part('anchor', 'ropeAnchor', 480, 100), part('ball', 'ball', 680, 100)],
    links: [],
  };
  expect(applyEdit(design, -1, { t: 'link', from: 'ball', to: 'anchor' }, () => 'rope')).toBe(true);
  return design;
}

describe('W03 unilateral rope constraints', () => {
  it('preserves length and orientation in persisted blueprints and rejects invalid length', () => {
    const design = fixture();
    expect(design.links[0]).toEqual({ id: 'rope', from: 'anchor', to: 'ball', length: 200, type: 'rope' });
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
    design.links[0].length = 0;
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })).toBeUndefined();
  });

  it('constrains maximum distance and can swing under gravity', () => {
    const design = fixture();
    const live = bodies(design);
    let swung = false;
    for (let i = 0; i < 300; i++) {
      step(live, design.links);
      const ball = live[1];
      expect(Math.hypot(ball.x - 480, ball.y - 100)).toBeLessThan(201);
      if (Math.abs(ball.x - 480) < 40 && ball.y > 272) swung = true;
    }
    expect(swung).toBe(true);
    const reset = bodies(design);
    for (let i = 0; i < 300; i++) step(reset, design.links);
    expect(reset).toEqual(live);
  });

  it('does not push a slack payload and leaves an invalid stretched rope inactive', () => {
    const design = fixture();
    for (const y of [160, 400]) {
      Object.assign(design.parts[1], { x: 480, y });
      const linked = bodies(design);
      const free = bodies(design);
      for (let i = 0; i < 5; i++) {
        step(linked, design.links);
        step(free, []);
      }
      expect(linked).toEqual(free);
    }
  });

  it('rejects duplicate anchor use, static targets, out-of-range links and old mission budgets', () => {
    const design = fixture();
    design.parts.push(part('second', 'ball', 480, 250), part('wall', 'beam', 480, 350));
    expect(applyEdit(design, -1, { t: 'link', from: 'anchor', to: 'second' })).toBe(false);
    design.links = [];
    expect(applyEdit(design, -1, { t: 'link', from: 'anchor', to: 'wall' })).toBe(false);
    expect(applyEdit(design, -2, { t: 'link', from: 'anchor', to: 'second' })).toBe(false);
    design.parts[1].x = 1000;
    expect(applyEdit(design, -1, { t: 'link', from: 'anchor', to: 'ball' })).toBe(false);
  });
});
