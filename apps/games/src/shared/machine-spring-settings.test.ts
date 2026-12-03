import { describe, expect, it } from 'vitest';
import { bodies, isPart, type Blueprint } from './machine.ts';
import { springProfile } from './machine-spring-rules.ts';
import { step } from './machine-physics.ts';
import { replayRun } from './machine-replay.ts';
import { applyEdit } from './machine-commands.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { partSignature } from './machine-part-settings.ts';

function design(frequency: number): Blueprint {
  return {
    parts: [
      { id: 'anchor', kind: 'softSpring', x: 480, y: 100, a: 0, springFrequency: frequency },
      { id: 'load', kind: 'ball', x: 480, y: 300, a: 0 },
    ],
    links: [{ id: 'spring', from: 'anchor', to: 'load', length: 200 }],
  };
}

describe('W02 spring instance settings', () => {
  it('preserves defaults, damping and the configured frequency for either link direction', () => {
    const [a, b] = design(6).parts;
    expect(springProfile(a, b)).toEqual({ frequency: 6, damping: 0.25 });
    expect(springProfile(b, a)).toEqual(springProfile(a, b));
    expect(springProfile({ ...a, springFrequency: undefined }, b)).toEqual({ frequency: 0.8, damping: 0.25 });
  });

  it('validates bounds, persisted settings and sandbox-only policy', () => {
    const d = design(6);
    const [a] = d.parts;
    for (const value of [NaN, Infinity, 0.49, 12.01, '6', null]) {
      expect(isPart({ ...a, springFrequency: value })).toBe(false);
    }
    expect(isPart({ ...a, kind: 'ball' })).toBe(false);
    expect(decodeBlueprintRecord({ schemaVersion: 1, design: d })?.design).toEqual(d);
    expect(partSignature(a)).not.toEqual(partSignature({ ...a, springFrequency: 0.8 }));
    expect(applyEdit({ parts: [], links: [] }, 0, { t: 'put', part: a })).toBe(false);
    expect(mechanicalRunIssue(d, 0)).toContain('Custom spring frequency');
    expect(mechanicalRunIssue(d, -1)).toBeUndefined();
  });

  it('changes suspension extension in the real solver and reproduces the run', () => {
    const soft = design(0.8);
    const stiff = design(6);
    const a = bodies(soft);
    const b = bodies(stiff);
    for (let tick = 0; tick < 360; tick++) {
      step(a, soft.links);
      step(b, stiff.links);
    }
    expect(a[1].y).toBeGreaterThan(b[1].y + 10);
    expect(replayRun(stiff, -1, 360)).toEqual(b);
  });
});
