import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Kind } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { DEFAULT_SPRING, springProfile } from './machine-spring-rules.ts';

function fixture(kind: Kind): Blueprint {
  const design: Blueprint = {
    parts: [part('anchor', kind, 480, 100), part('load', 'ball', 480, 300)],
    links: [],
  };
  expect(applyEdit(design, -1, { t: 'link', from: 'anchor', to: 'load' }, () => 'spring')).toBe(true);
  return design;
}

function run(design: Blueprint, ticks = 360) {
  const live = bodies(design);
  for (let i = 0; i < ticks; i++) step(live, design.links);
  return live;
}

describe('W03 spring suspension profiles', () => {
  it('retains the legacy spring settings and rest length', () => {
    const design = fixture('peg');
    expect(springProfile(design.parts[0], design.parts[1])).toEqual(DEFAULT_SPRING);
    expect(design.links[0].length).toBe(200);
    expect(run(design)).toEqual(run(design));
  });

  it('settles to different physical extensions under gravity', () => {
    const soft = run(fixture('softSpring'))[1];
    const stiff = run(fixture('stiffSpring'))[1];
    expect(soft.y).toBeGreaterThan(315);
    expect(soft.y).toBeLessThan(330);
    expect(stiff.y).toBeGreaterThan(300);
    expect(stiff.y).toBeLessThan(303);
  });

  it('compresses and extends towards rest length; high damping suppresses overshoot', () => {
    const soft = fixture('softSpring');
    const damped = fixture('dampedSpring');
    for (const d of [soft, damped]) d.parts[1].y = 260;
    const a = bodies(soft);
    const b = bodies(damped);
    let maxSoft = 260;
    let maxDamped = 260;
    for (let i = 0; i < 240; i++) {
      step(a, soft.links);
      step(b, damped.links);
      maxSoft = Math.max(maxSoft, a[1].y);
      maxDamped = Math.max(maxDamped, b[1].y);
    }
    expect(maxSoft).toBeGreaterThan(maxDamped + 10);
    expect(b[1].y).toBeGreaterThan(315);
    expect(Math.abs(b[1].vy)).toBeLessThan(5);
    expect(run(damped, 240)).toEqual(b);
  });

  it('rejects a second spring on one anchor and respects mission budgets', () => {
    const design = fixture('softSpring');
    design.parts.push(part('other', 'ball', 560, 300));
    expect(applyEdit(design, -1, { t: 'link', from: 'anchor', to: 'other' })).toBe(false);
    expect(mechanicalRunIssue(design, -2)).toContain('excess spring');
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
  });
});
