import { describe, expect, it } from 'vitest';
import { bodies, isPart, type Blueprint, type Part } from './machine.ts';
import { springProfile } from './machine-spring-rules.ts';
import { instanceParameters } from './machine-instance-parameters.ts';
import { partSignature } from './machine-part-settings.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { replayRun } from './machine-replay.ts';

const anchor: Part = { id: 'anchor', kind: 'softSpring', x: 480, y: 100, a: 0 };

function fixture(damping: number): Blueprint {
  return {
    parts: [
      { ...anchor, springFrequency: 0.8, springDamping: damping },
      { id: 'load', kind: 'ball', x: 480, y: 260, a: 0 },
    ],
    links: [{ id: 'spring', from: 'anchor', to: 'load', length: 200 }],
  };
}

describe('W02 independent spring damping', () => {
  it('describes both controls, validates zero and preserves both settings', () => {
    expect(instanceParameters('softSpring').map((p) => p.key)).toEqual(['springFrequency', 'springDamping']);
    const design = fixture(0);
    const [a, b] = design.parts;
    expect(isPart(a)).toBe(true);
    expect(springProfile(a, b)).toEqual({ frequency: 0.8, damping: 0 });
    expect(springProfile(anchor, b)).toEqual({ frequency: 0.8, damping: 0.25 });
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
    for (const value of [-0.01, 1.01, NaN, Infinity, null, '0']) {
      expect(isPart({ ...a, springDamping: value })).toBe(false);
    }
    expect(isPart({ ...a, kind: 'ball' })).toBe(false);
    expect(partSignature(a)).not.toEqual(partSignature({ ...a, springDamping: 1 }));
    expect(applyEdit({ parts: [], links: [] }, 0, { t: 'put', part: { ...anchor, springDamping: 0 } })).toBe(false);
    expect(mechanicalRunIssue({ ...design, parts: [{ ...anchor, springDamping: 0 }, b] }, 0)).toContain(
      'Custom spring damping',
    );
  });

  it('reduces physical overshoot and reproduces the damped run', () => {
    const soft = fixture(0.25);
    const damped = fixture(1);
    const a = bodies(soft);
    const b = bodies(damped);
    let maxSoft = 260;
    let maxDamped = 260;
    for (let tick = 0; tick < 240; tick++) {
      step(a, soft.links);
      step(b, damped.links);
      maxSoft = Math.max(maxSoft, a[1].y);
      maxDamped = Math.max(maxDamped, b[1].y);
    }
    expect(maxSoft).toBeGreaterThan(maxDamped + 10);
    expect(replayRun(damped, -1, 240)).toEqual(b);
  });
});
