import type { V2Puzzle } from './machine-v2-types.ts';

const rows = (values: readonly (readonly unknown[])[]) => values.map((value) => JSON.stringify(value)).toSorted();

// Recommendations distinguish causal designs rather than timer values or layout.
// This key never replaces the exact fingerprint, mission hash or reference hash.
export function v2RecommendationKey(puzzle: V2Puzzle): string {
  const { objectivePattern, graph, concepts } = puzzle.metadata;
  const { inventory, budget, wires, transmissions, ropes, springs, welds } = puzzle.level;
  return JSON.stringify({
    pattern: objectivePattern,
    nodes: rows(graph.nodes.map(({ id, fragment, kind }) => [id, fragment, kind])),
    edges: rows(
      graph.edges.map(({ from, to, channel, sourcePort, targetPort, fragment }) => [
        from,
        to,
        channel,
        sourcePort ?? null,
        targetPort ?? null,
        fragment ?? null,
      ]),
    ),
    concepts: [...new Set(concepts)].toSorted(),
    inventory: rows(Object.entries(inventory ?? {})),
    budgets: [budget, wires ?? 0, transmissions ?? 0, ropes ?? 0, springs ?? 0, welds ?? 0],
  });
}
