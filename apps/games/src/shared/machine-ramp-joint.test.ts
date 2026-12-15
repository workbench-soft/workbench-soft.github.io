import { describe, expect, it } from 'vitest';
import type { Part } from './machine.ts';
import { PHYSICAL_01 } from './machine-curated-physical-01.ts';
import { planarBlocker } from './machine-planar-placement.ts';
import { overlappingParts } from './machine-overlap-diagnostics.ts';
import { joinedRampEnds } from './machine-ramp-joint.ts';

const [a, b] = PHYSICAL_01.solution;

function seamEvidence(first: Part, second: Part) {
  return {
    forward: joinedRampEnds(first, second),
    reverse: joinedRampEnds(second, first),
    firstBlocker: planarBlocker([first], [second, ...PHYSICAL_01.level.parts]),
    secondBlocker: planarBlocker([second], [first, ...PHYSICAL_01.level.parts]),
    overlaps: overlappingParts({ parts: [first, second, ...PHYSICAL_01.level.parts], links: [] }),
  };
}

const clearSeam = {
  forward: true,
  reverse: true,
  firstBlocker: undefined,
  secondBlocker: undefined,
  overlaps: [],
};

describe('Static ramp end seams', () => {
  it('admits the authored continuous downhill handoff in either placement order', () => {
    expect(seamEvidence(a, b)).toEqual(clearSeam);
    expect(seamEvidence(a, { ...b, a: b.a + Math.PI })).toEqual(clearSeam);
  });

  it('admits each independently perturbed reference ramp', () => {
    const { position, angle } = PHYSICAL_01.metadata.perturbation;
    for (const [key, delta] of [
      ['x', position],
      ['x', -position],
      ['y', position],
      ['y', -position],
      ['a', angle],
      ['a', -angle],
    ] as const) {
      expect(seamEvidence({ ...a, [key]: a[key] + delta }, b)).toEqual(clearSeam);
      expect(seamEvidence(a, { ...b, [key]: b[key] + delta })).toEqual(clearSeam);
    }
  });

  it('rejects deep overlap, side overlap, crossing ramps and other solid parts', () => {
    for (const other of [
      { ...b, x: a.x, y: a.y },
      { ...b, x: a.x + 10, y: a.y + 5 },
      { ...b, x: a.x + 65, y: a.y + 33 },
      { ...b, x: a.x - 4, y: a.y + 9 },
      { ...b, x: a.x, y: a.y, a: a.a + Math.PI / 2 },
      { ...b, x: a.x, y: a.y, kind: 'ball' },
      { ...b, x: a.x, y: a.y, kind: 'beam' },
      { ...b, size: 300 },
    ] satisfies Part[]) {
      expect(joinedRampEnds(a, other)).toBe(false);
      expect(joinedRampEnds(other, a)).toBe(false);
      expect(planarBlocker([a], [other])).toBe(other);
      expect(planarBlocker([other], [a])).toBe(a);
      expect(overlappingParts({ parts: [a, other], links: [] })).toEqual([a.id, other.id]);
    }
  });
});
