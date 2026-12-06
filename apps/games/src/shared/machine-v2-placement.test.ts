import { describe, expect, it } from 'vitest';
import { generateV2 } from './machine-v2-generator.ts';
import { v2LevelId } from './machine-v2-id.ts';
import { v2ReferenceDesign } from './machine-v2-design.ts';
import { simulateV2Design } from './machine-v2-simulation.ts';
import { v2EvidenceRoles } from './machine-v2-roles.ts';

describe('W06 electrical placement freedom', () => {
  it('binds a unique timing component by identity and operation rather than an arbitrary pixel region', () => {
    const id = v2LevelId(1);
    const puzzle = generateV2(id);
    const stage = puzzle.solution.find((part) => part.kind === 'adjustableTimer')!;
    expect(puzzle.level.evidenceRoles?.every((role) => role.zone === undefined)).toBe(true);
    stage.x = 1777;
    stage.y = 555;
    expect(simulateV2Design(id, v2ReferenceDesign(id, puzzle), 900).won).toBe(true);
  });
  it('retains disjoint regions only when equal-kind instances need distinct roles', () => {
    const roles = [
      { id: 'role-a', kind: 'relay' as const, zone: { x: 100, y: 100, radius: 32 } },
      { id: 'role-b', kind: 'relay' as const, zone: { x: 300, y: 100, radius: 32 } },
      { id: 'role-drive', kind: 'switchedGear' as const, zone: { x: 480, y: 300, radius: 32 } },
    ];
    expect(v2EvidenceRoles(roles)).toEqual([roles[0], roles[1], { id: 'role-drive', kind: 'switchedGear' }]);
  });
});
