import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { resolveLinkPorts } from './machine-link-ports.ts';

function fixture(angle: number): Blueprint {
  const design: Blueprint = {
    parts: [
      part('rack', 'rackRail', 480, 300, angle),
      part('pinion', 'gearDrive', 480 - 44 * Math.sin(angle), 300 + 44 * Math.cos(angle)),
    ],
    links: [],
  };
  expect(applyEdit(design, -1, { t: 'link', from: 'pinion', to: 'rack' }, () => 'rack-drive')).toBe(true);
  expect(mechanicalRunIssue(design, -1)).toBeUndefined();
  return design;
}

describe('W03 native rack and pinion', () => {
  it.each([0, Math.PI])('translates by pitch radius times angle with a bounded stroke (angle=%s)', (angle) => {
    const design = fixture(angle);
    const live = bodies(design);
    for (let i = 0; i < 180; i++) {
      step(live, design.links);
      const dx = live[0].x - 480;
      const dy = live[0].y - 300;
      const along = dx * Math.cos(angle) + dy * Math.sin(angle);
      expect(Math.abs(-dx * Math.sin(angle) + dy * Math.cos(angle))).toBeLessThan(1);
      expect(Math.abs(along - 32 * live[1].a)).toBeLessThan(1);
      expect(along).toBeGreaterThanOrEqual(-1);
      expect(along).toBeLessThan(121);
    }
    expect(Math.hypot(live[0].x - 480, live[0].y - 300)).toBeCloseTo(120, 0);
    expect(live[1].spin).toBeCloseTo(0, 1);
    const reset = bodies(design);
    for (let i = 0; i < 180; i++) step(reset, design.links);
    expect(reset).toEqual(live);
  });

  it('validates geometry, budget, one pinion per rack and persisted endpoint identities', () => {
    const design = fixture(0);
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
    const parts = new Map(design.parts.map((p) => [p.id, p]));
    expect(resolveLinkPorts(design.links[0], parts)?.from.portId).toBe('axle');
    expect(resolveLinkPorts(design.links[0], parts)?.to.portId).toBe('rack');
    design.parts.push(part('second', 'gearDrive', 480, 256));
    expect(applyEdit(design, -1, { t: 'link', from: 'rack', to: 'second' })).toBe(false);
    design.parts[1].y += 20;
    expect(mechanicalRunIssue(design, -1)).toContain('spacing');
    design.parts[1].y -= 20;
    expect(mechanicalRunIssue(design, -2)).toContain('excess drive');
  });

  it('does not move an unconnected horizontal rack', () => {
    const design = fixture(0);
    const live = bodies(design);
    for (let i = 0; i < 180; i++) step(live, []);
    expect(live[0].x).toBeCloseTo(480);
  });
});
