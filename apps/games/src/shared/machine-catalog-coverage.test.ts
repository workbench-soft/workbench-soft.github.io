import { describe, expect, it } from 'vitest';
import { PARTS } from './machine.ts';
import { authoredAt, authoredId } from './machine-authored.ts';
import { catalogExampleCoverage } from './machine-catalog-coverage.ts';

describe('W02 catalogue example coverage', () => {
  it('accounts for every published kind without pretending inventory is a reference solution', () => {
    const coverage = catalogExampleCoverage();
    expect(coverage.schemaVersion).toBe(1);
    expect(coverage.entries.map(({ kind }) => kind)).toEqual(Object.keys(PARTS));
    expect(coverage.missing).toEqual(coverage.entries.filter((row) => !row.missions.length).map((row) => row.kind));
    expect(coverage.entries.find(({ kind }) => kind === 'hamster')?.missions).toContainEqual({
      missionId: authoredId(0),
      role: 'solution',
    });
    expect(coverage.entries.find(({ kind }) => kind === 'ball')?.missions).toContainEqual({
      missionId: authoredId(0),
      role: 'locked',
    });
    for (const { kind, missions } of coverage.entries) {
      expect(new Set(missions.map(({ missionId, role }) => missionId + ':' + role)).size).toBe(missions.length);
      for (const { missionId, role } of missions) {
        const puzzle = authoredAt(missionId)!;
        const parts = role === 'locked' ? puzzle.level.parts : puzzle.solution;
        expect(parts.some((part) => part.kind === kind)).toBe(true);
      }
    }
    for (const kind of [
      'marble',
      'bowling',
      'cork',
      'brick',
      'block',
      'xorGate',
      'nandGate',
      'norGate',
      'setResetLatch',
      'tickRegister',
    ]) {
      expect(coverage.entries.find((entry) => entry.kind === kind)?.missions.length).toBeGreaterThan(0);
    }
    console.info(
      'KINETIC_CATALOG_COVERAGE',
      JSON.stringify({
        total: coverage.entries.length,
        covered: coverage.entries.length - coverage.missing.length,
        missing: coverage.missing,
      }),
    );
    expect(coverage.missing).toEqual([]);
    expect(catalogExampleCoverage()).toEqual(coverage);
  });
});
