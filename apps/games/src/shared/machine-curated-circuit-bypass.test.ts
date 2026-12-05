import { describe, expect, it } from 'vitest';
import { CURATED_CIRCUIT_MISSIONS } from './machine-curated-circuits.ts';
import { circuitDesign, runCircuit } from './machine-curated-circuit-fixture.ts';
import { makeConnection } from './machine-wires.ts';

describe('W05 circuit shortcuts cannot replace the required causal stage', () => {
  for (const puzzle of CURATED_CIRCUIT_MISSIONS) {
    it(puzzle.level.title + ': rejects direct stage shortcuts', () => {
      const design = circuitDesign(puzzle);
      for (const stage of puzzle.solution) {
        const incoming = design.links.filter((l) => l.type === 'wire' && l.to === stage.id);
        const outgoing = design.links.filter((l) => l.type === 'wire' && l.from === stage.id);
        if (incoming.length !== 1 || outgoing.length !== 1) continue;
        const links = design.links.filter((l) => l !== incoming[0] && l !== outgoing[0]);
        const from = design.parts.find((p) => p.id === incoming[0].from)!;
        const to = design.parts.find((p) => p.id === outgoing[0].to)!;
        const shortcut = makeConnection(from, to, links, -1, 'shortcut', design.parts, outgoing[0].targetPort);
        if (!shortcut) continue;
        // Leave the bypassed part on the board so role presence alone cannot pass this check.
        const result = runCircuit(puzzle, { ...design, links: [...links, shortcut] });
        expect({ stage: stage.kind, result }).toMatchObject({ result: { won: false } });
      }
    });
  }
});
