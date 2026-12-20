import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { missionSolverVersion } from './machine-mission-solver-version.ts';
import { authoredMissionContract, missionRevision, referenceMissionContract } from './machine-mission-contract.ts';
import { verifyAuthoredReference } from './machine-reference-verification.ts';

describe('W02 mission revision contract', () => {
  it('keeps published mission IDs and binds every reference to its solver', async () => {
    const contracts = await Promise.all(AUTHORED.map((_puzzle, i) => authoredMissionContract(authoredId(i))));
    expect(contracts.map((contract) => contract?.missionId)).toEqual(AUTHORED.map((_puzzle, i) => authoredId(i)));
    for (const [index, contract] of contracts.entries()) {
      expect(contract?.schemaVersion).toBe(1);
      expect(contract?.solverVersion).toBe(missionSolverVersion(AUTHORED[index].level));
      expect(contract?.missionRevision).toMatch(/^[a-f0-9]{64}$/);
      expect(contract?.referenceRevision).toMatch(/^[a-f0-9]{64}$/);
    }
    expect(await authoredMissionContract(-1)).toBeUndefined();
  });

  it('changes the revision for gameplay changes but not presentation text', async () => {
    const base = AUTHORED[0];
    const revision = await missionRevision(base);
    const renamed = { ...base, level: { ...base.level, title: 'Renamed' } };
    expect(await missionRevision(renamed)).toBe(revision);
    const changed = { ...base, level: { ...base.level, budget: base.level.budget + 1 } };
    expect(await missionRevision(changed)).not.toBe(revision);
    const reordered = { ...base, level: { ...base.level, inventory: { ...base.level.inventory } } };
    expect(await missionRevision(reordered)).toBe(revision);
  });

  it('captures both revisions at invocation, including nested wire endpoints', async () => {
    const id = authoredId(0);
    const input = structuredClone(AUTHORED[0]);
    const puzzle = { ...input, solutionWires: [['a', 'b']] as [string, string][] };
    const expected = await referenceMissionContract(id, puzzle);
    const pending = referenceMissionContract(id, puzzle);
    puzzle.level.budget += 1;
    puzzle.solution[0].x += 1;
    puzzle.solutionWires[0][1] = 'c';
    expect(await pending).toEqual(expected);
    expect(await referenceMissionContract(id, puzzle)).not.toEqual(expected);
  });

  it('reproduces reference victory and returns deterministic failure diagnostics', async () => {
    const id = authoredId(0);
    const first = await verifyAuthoredReference(id);
    expect(first.won).toBe(true);
    expect(await verifyAuthoredReference(id)).toEqual(first);
    const failed = await verifyAuthoredReference(id, 1);
    expect(failed.won).toBe(false);
    expect(failed.tick).toBe(1);
    expect(failed.missionRevision).toBe(first.missionRevision);
    expect(failed.solverVersion).toBe(first.solverVersion);
    expect(failed.finalPoses.length).toBeGreaterThan(0);
  });
});
