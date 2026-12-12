import { describe, expect, it } from 'vitest';
import { CURATED_CIRCUIT_MISSIONS } from './machine-curated-circuits.ts';
import { circuitDesign, runCircuit } from './machine-curated-circuit-fixture.ts';
import { makeConnection } from './machine-wires.ts';
import type { CuratedMission } from './machine-curated-types.ts';

// Each stage with one wire in and one wire out, rewired so the wire skips it.
function shortcuts(puzzle: CuratedMission) {
  const design = circuitDesign(puzzle);
  return puzzle.solution.flatMap((stage) => {
    const incoming = design.links.filter((l) => l.type === 'wire' && l.to === stage.id);
    const outgoing = design.links.filter((l) => l.type === 'wire' && l.from === stage.id);
    if (incoming.length !== 1 || outgoing.length !== 1) return [];
    const links = design.links.filter((l) => l !== incoming[0] && l !== outgoing[0]);
    const from = design.parts.find((p) => p.id === incoming[0].from)!;
    const to = design.parts.find((p) => p.id === outgoing[0].to)!;
    const shortcut = makeConnection(from, to, links, -1, 'shortcut', design.parts, outgoing[0].targetPort);
    // Leave the bypassed part on the board so role presence alone cannot pass this check.
    return shortcut ? [{ stage: stage.kind, design: { ...design, links: [...links, shortcut] } }] : [];
  });
}

describe('W05 circuit shortcuts cannot replace the required causal stage', () => {
  for (const puzzle of CURATED_CIRCUIT_MISSIONS) {
    // Seven missions have no stage a single wire can skip; they report as skipped, not passed.
    const candidates = shortcuts(puzzle);
    it.runIf(candidates.length > 0)(puzzle.level.title + ': rejects direct stage shortcuts', () => {
      for (const { stage, design } of candidates) {
        const result = runCircuit(puzzle, design);
        expect({ stage, result }).toMatchObject({ result: { won: false } });
      }
    });
  }
});
