import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { hasInvalidHoist } from './machine-hoist-rules.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';

function fixture(): Blueprint {
  const design: Blueprint = {
    parts: [
      part('hoist', 'liftingBlock', 480, 100),
      part('heavy', 'weight', 432, 300),
      part('light', 'ball', 528, 300),
    ],
    links: [],
  };
  expect(applyEdit(design, -1, { t: 'link', from: 'heavy', to: 'hoist' }, () => 'left')).toBe(true);
  expect(hasInvalidHoist(design.parts, design.links)).toBe(true);
  expect(applyEdit(design, -1, { t: 'link', from: 'hoist', to: 'light' }, () => 'right')).toBe(true);
  expect(hasInvalidHoist(design.parts, design.links)).toBe(false);
  return design;
}

describe('W03 counterweight lifting block', () => {
  it('preserves total length while a heavy load raises a light load', () => {
    const design = fixture();
    const live = bodies(design);
    for (let i = 0; i < 35; i++) {
      step(live, design.links);
      const a = Math.hypot(live[1].x - 432, live[1].y - 100);
      const b = Math.hypot(live[2].x - 528, live[2].y - 100);
      expect(a + b).toBeCloseTo(400, 0);
    }
    expect(live[1].y).toBeGreaterThan(340);
    expect(live[2].y).toBeLessThan(260);
    const reset = bodies(design);
    for (let i = 0; i < 35; i++) step(reset, design.links);
    expect(reset).toEqual(live);
  });

  it('has no lifting effect with a missing or invalid port', () => {
    const design = fixture();
    for (const links of [design.links.slice(0, 1), [{ ...design.links[0], length: 80 }, design.links[1]]]) {
      expect(hasInvalidHoist(design.parts, links)).toBe(true);
      const live = bodies(design);
      for (let i = 0; i < 35; i++) step(live, links);
      expect(live[2].y).toBeGreaterThan(300);
    }
  });

  it('persists explicit ports and rejects reuse of occupied ports', () => {
    const design = fixture();
    expect(design.links.map((l) => l.type)).toEqual(['hoistLeft', 'hoistRight']);
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
    design.parts.push(part('extra', 'ball', 432, 400));
    expect(applyEdit(design, -1, { t: 'link', from: 'hoist', to: 'extra' })).toBe(false);
  });
});
