import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { resolveLinkPorts } from './machine-link-ports.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';

function fixture(lift = false): Blueprint {
  const design: Blueprint = {
    parts: [
      part('mount', lift ? 'rigidLift' : 'rigidMount', 430, 340, lift ? -Math.PI / 2 : 0),
      part('load', 'ball', 480, 340, 0.4),
    ],
    links: [],
  };
  expect(applyEdit(design, -1, { t: 'link', from: 'load', to: 'mount' }, () => 'joint')).toBe(true);
  return design;
}

function run(design: Blueprint, ticks: number) {
  const live = bodies(design);
  for (let i = 0; i < ticks; i++) step(live, design.links);
  return live;
}

describe('W03 rigid mounts', () => {
  it('holds a loaded static joint without translation or rotation', () => {
    const design = fixture();
    const live = run(design, 360);
    expect(live[1].x).toBeCloseTo(480, 1);
    expect(live[1].y).toBeCloseTo(340, 1);
    expect(live[1].a).toBeCloseTo(0.4, 2);
    expect(run(design, 360)).toEqual(live);
    const unlinked = run({ ...design, links: [] }, 120);
    expect(unlinked[1].y).toBeGreaterThan(400);
  });

  it('carries the load with the powered bracket while preserving relative pose', () => {
    const design = fixture(true);
    const live = run(design, 240);
    expect(live[1].y).toBeCloseTo(220, 0);
    expect(live[1].x - live[0].x).toBeCloseTo(50, 1);
    expect(live[1].y - live[0].y).toBeCloseTo(0, 1);
    expect(live[1].a - live[0].a).toBeCloseTo(0.4 + Math.PI / 2, 2);
    expect(run(design, 240)).toEqual(live);
  });

  it('preserves the saved connection and refuses duplicate, distant and over-budget joints', () => {
    const design = fixture();
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
    const byId = new Map(design.parts.map((p) => [p.id, p]));
    expect(resolveLinkPorts(design.links[0], byId)?.from.portId).toBe('weld-mount');
    expect(resolveLinkPorts(design.links[0], byId)?.to.portId).toBe('weld-load');
    design.parts.push(part('other', 'ball', 430, 390));
    expect(applyEdit(design, -1, { t: 'link', from: 'mount', to: 'other' })).toBe(false);
    expect(mechanicalRunIssue(design, -2)).toContain('excess rigid');
    design.parts[1].x += 200;
    expect(mechanicalRunIssue(design, -1)).toContain('rigid joint spacing');
  });

  it.each(['beam', 'rigidMount', 'rigidLift', 'lever'] as const)('rejects a %s as a rigid load', (kind) => {
    const design: Blueprint = {
      parts: [part('mount', 'rigidMount', 430, 340), part('load', kind, 480, 340)],
      links: [],
    };
    expect(applyEdit(design, -1, { t: 'link', from: 'mount', to: 'load' })).toBe(false);
    design.links.push({ id: 'forged', type: 'weld', from: 'mount', to: 'load', length: 50 });
    expect(mechanicalRunIssue(design, -1)).toContain('compatible endpoints');
  });

  it('rejects a second bracket for the same load and refuses dangling endpoints', () => {
    const design = fixture();
    design.parts.push(part('second', 'rigidMount', 530, 340));
    expect(applyEdit(design, -1, { t: 'link', from: 'second', to: 'load' })).toBe(false);
    design.links[0].to = 'missing';
    expect(mechanicalRunIssue(design, -1)).toContain('compatible endpoints');
  });
});
