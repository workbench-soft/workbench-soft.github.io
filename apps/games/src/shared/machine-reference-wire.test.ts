import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { authoredAt, authoredId } from './machine-authored.ts';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import { referenceMissionContract } from './machine-mission-contract.ts';
import { part, type ReferenceWire } from './machine-puzzle-builder.ts';
import { validReferenceWire } from './machine-reference-wire.ts';
import { verifyReference } from './machine-reference-verification.ts';
import type { Blueprint } from './machine.ts';

describe('W02 named reference connection ports', () => {
  const parts = [
    part('solution-a', 'manualSwitch', 100, 100),
    part('solution-b', 'manualSwitch', 200, 100),
    part('solution-latch', 'setResetLatch', 300, 100),
  ];
  it('retains explicit roles irrespective of connection order', () => {
    const design: Blueprint = { parts, links: [] };
    const wires: ReferenceWire[] = [
      ['solution-a', 'solution-latch', 'reset'],
      ['solution-b', 'solution-latch', 'set'],
    ];
    for (const wire of wires) {
      expect(validReferenceWire(wire, parts)).toBe(true);
      const [from, to, targetPort] = wire;
      expect(applyEdit(design, -1, { t: 'link', from, to, targetPort })).toBe(true);
    }
    expect(design.links.map((link) => link.targetPort)).toEqual(['reset', 'set']);
    expect(validReferenceWire(['solution-latch', 'solution-a', 'set'], parts)).toBe(false);
    expect(validReferenceWire(['solution-a', 'solution-latch', 'unknown'], parts)).toBe(false);
    expect(validReferenceWire(['solution-a', 'solution-latch', undefined], parts)).toBe(false);
    expect(validReferenceWire(['solution-a', 'solution-latch'], parts)).toBe(true);
  });

  it('hashes explicit roles and rejects named ports on non-latch references', async () => {
    const id = authoredId(0);
    const base = structuredClone(authoredAt(id)!);
    const implicit = { ...base, solutionWires: [['challenge-ball', 'solution-wheel']] as ReferenceWire[] };
    const named = { ...base, solutionWires: [['challenge-ball', 'solution-wheel', 'reset']] as ReferenceWire[] };
    const a = await referenceMissionContract(id, implicit);
    const b = await referenceMissionContract(id, named);
    expect(a.missionRevision).toBe(b.missionRevision);
    expect(a.referenceRevision).not.toBe(b.referenceRevision);
    expect(authoredMissionIssue(named)).toBe('invalid reference connection');
    await expect(verifyReference(id, named)).rejects.toThrow('Invalid reference connection');
  });
});
