import type { Authored } from './machine-puzzle-builder.ts';

// Equivalent player constructions may create parts and links in any order.
// Reference IDs are not a hidden condition of victory.
export function v2PlayerRecipe(reference: Authored): Authored {
  const puzzle = structuredClone(reference);
  const ids = new Map(
    puzzle.solution.map((part, i) => [part.id, '00000000-0000-4000-8000-' + String(i + 1).padStart(12, '0')]),
  );
  for (const part of puzzle.solution) part.id = ids.get(part.id)!;
  for (const wire of puzzle.solutionWires ?? []) {
    wire[0] = ids.get(wire[0]) ?? wire[0];
    wire[1] = ids.get(wire[1]) ?? wire[1];
  }
  puzzle.solution.reverse();
  puzzle.solutionWires?.reverse();
  return puzzle;
}
