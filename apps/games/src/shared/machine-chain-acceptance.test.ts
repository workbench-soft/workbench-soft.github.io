import { describe, expect, it } from 'vitest';
import { bodies, STEP, WORLD, type Blueprint } from './machine.ts';
import { step } from './machine-physics.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { applyEdit } from './machine-commands.ts';

describe('W02 M02 constraint chain acceptance', () => {
  it('maintains the ratio and bounded state across twelve connected axles', () => {
    const design: Blueprint = { parts: [{ id: 'drive', kind: 'gearDrive', x: 400, y: 300, a: 0 }], links: [] };
    for (let index = 1; index < 12; index++) {
      const id = 'gear-' + index;
      design.parts.push({ id, kind: 'gearSmall', x: 456 + (index - 1) * 48, y: 300, a: 0 });
      const from = index === 1 ? 'drive' : 'gear-' + (index - 1);
      expect(applyEdit(design, -1, { t: 'link', from, to: id }, () => 'link-' + index)).toBe(true);
    }
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
    const live = bodies(design);
    for (let tick = 0; tick < 600; tick++) step(live, design.links);
    expect(live[0].spin).toBeCloseTo(3, 0);
    for (const [index, body] of live.entries()) {
      expect(body.x).toBeCloseTo(design.parts[index].x);
      expect(body.y).toBeCloseTo(design.parts[index].y);
      expect(Math.abs(body.spin)).toBeLessThan(10);
      expect([body.x, body.y, body.a, body.vx, body.vy, body.spin].every(Number.isFinite)).toBe(true);
      expect(body.spin).toBeCloseTo(index === 0 ? 3 : index % 2 ? -4 : 4, 0);
    }
    const reset = bodies(design);
    for (let tick = 0; tick < 600; tick++) step(reset, design.links);
    expect(reset).toEqual(live);
  });

  it('keeps a heavily loaded rope within its maximum length', () => {
    const design: Blueprint = {
      parts: [
        { id: 'anchor', kind: 'ropeAnchor', x: 400, y: 100, a: 0 },
        { id: 'load', kind: 'weight', x: 640, y: 100, a: 0 },
      ],
      links: [{ id: 'rope', type: 'rope', from: 'anchor', to: 'load', length: 240 }],
    };
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
    const live = bodies(design);
    for (let tick = 0; tick < 600; tick++) {
      step(live, design.links);
      const distance = Math.hypot(live[1].x - live[0].x, live[1].y - live[0].y);
      expect(distance).toBeLessThanOrEqual(245);
      expect(Math.abs(live[1].vy)).toBeLessThan(WORLD / STEP);
    }
    expect(live[1].y).toBeGreaterThan(100);
  });
});
