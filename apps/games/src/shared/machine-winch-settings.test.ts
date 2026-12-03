import { describe, expect, it } from 'vitest';
import { bodies, isPart, PARTS, type Blueprint, type Part } from './machine.ts';
import { instanceParameters } from './machine-instance-parameters.ts';
import { effectiveWinch } from './machine-winch-settings.ts';
import { partSignature } from './machine-part-settings.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { applyEdit } from './machine-commands.ts';
import { step } from './machine-physics.ts';
import { replayRun } from './machine-replay.ts';

const anchor: Part = { id: 'winch', kind: 'heavyWinch', x: 480, y: 100, a: 0 };

function fixture(force: number): Blueprint {
  return {
    parts: [
      { ...anchor, winchSpeed: 50, winchForce: force, winchMinimum: 70 },
      { id: 'load', kind: 'weight', x: 480, y: 340, a: 0 },
    ],
    links: [{ id: 'rope', from: 'load', to: 'winch', length: 240, type: 'rope' }],
  };
}

describe('W02 winch instance parameters', () => {
  it('validates and preserves independent settings and original catalog defaults', () => {
    const design = fixture(160);
    const [part] = design.parts;
    const spec = PARTS.heavyWinch.winch!;
    const keys = instanceParameters('heavyWinch').map((p) => p.key);
    expect(keys).toEqual(['winchSpeed', 'winchForce', 'winchMinimum']);
    expect(effectiveWinch(anchor, spec)).toEqual(spec);
    expect(effectiveWinch(part, spec)).toEqual({ speed: 50, force: 160, minimum: 70 });
    expect(isPart(part)).toBe(true);
    expect(isPart({ ...part, winchSpeed: 0 })).toBe(false);
    expect(isPart({ ...part, winchForce: Infinity })).toBe(false);
    expect(isPart({ ...part, winchMinimum: 481 })).toBe(false);
    expect(isPart({ ...part, kind: 'ropeAnchor' })).toBe(false);
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
    expect(partSignature(part)).not.toEqual(partSignature({ ...part, winchForce: 45 }));
    expect(applyEdit({ parts: [], links: [] }, 0, { t: 'put', part })).toBe(false);
    expect(mechanicalRunIssue(design, 0)).toContain('Custom winch settings');
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
  });

  it('applies the configured force to the actual cable and replays the same result', () => {
    const weak = fixture(45);
    const strong = fixture(160);
    const a = bodies(weak);
    const b = bodies(strong);
    for (let tick = 0; tick < 420; tick++) {
      step(a, weak.links);
      step(b, strong.links);
    }
    expect(a[1].y).toBeGreaterThan(330);
    expect(b[1].y).toBeLessThan(220);
    expect(replayRun(strong, -1, 420)).toEqual(b);
  });
});
