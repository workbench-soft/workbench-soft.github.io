import { applyEdit } from './machine-commands.ts';
import { levelBlueprint } from './machine-levels.ts';
import type { Authored } from './machine-puzzle-builder.ts';
import { validReferenceWire } from './machine-reference-wire.ts';

// Alternatives are built through the same inventory, geometry and port rules as player edits.
export function v2ReferenceDesign(id: number, puzzle: Authored, dx = 0, dy = 0) {
  const design = levelBlueprint(id);
  for (const part of puzzle.solution) {
    const shifted = { ...part, x: part.x + dx, y: part.y + dy };
    if (!applyEdit(design, id, { t: 'put', part: shifted })) throw Error('Invalid V2 reference part ' + part.id);
  }
  for (const [index, wire] of (puzzle.solutionWires ?? []).entries()) {
    if (!validReferenceWire(wire, design.parts)) throw Error('Invalid V2 reference connection');
    const [from, to, targetPort] = wire;
    if (!applyEdit(design, id, { t: 'link', from, to, targetPort }, () => 'v2-reference-' + index))
      throw Error('Invalid V2 reference connection ' + from + ' to ' + to);
  }
  return design;
}
