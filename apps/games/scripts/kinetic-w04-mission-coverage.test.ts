import { describe, expect, it } from 'vitest';
import { W04_FAMILIES, w04MissionCoverage } from './kinetic-w04-mission-coverage.ts';

describe('Kinetic W04 M06 mission coverage', () => {
  it('lists every electrical, field, pneumatic and controlled family', () => {
    expect(W04_FAMILIES).toEqual(expect.arrayContaining(['clock', 'magnetic-repulsion', 'pressure-cylinder']));
    expect(new Set(W04_FAMILIES).size).toBe(W04_FAMILIES.length);
  });

  it('gives each W04 family at least one training and one combined authored mission', () => {
    const report = w04MissionCoverage();
    expect(report.missingTraining).toEqual([]);
    expect(report.missingCombined).toEqual([]);
  });
});
