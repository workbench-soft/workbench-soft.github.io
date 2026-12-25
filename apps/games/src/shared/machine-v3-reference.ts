import type { Authored } from './machine-puzzle-builder.ts';
import { generateV3 } from './machine-v3-generator.ts';

/** A wall board with its solution. Server and tests only: the browser builds the board alone. */
export function v3Reference(id: number): Authored {
  const { level, spots } = generateV3(id);
  return { level, solution: spots.map((spot) => ({ id: 'solution-' + spot.kind, ...spot })) };
}
