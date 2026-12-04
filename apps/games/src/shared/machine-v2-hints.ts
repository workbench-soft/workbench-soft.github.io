import { PARTS, type Part } from './machine.ts';
import type { Authored } from './machine-puzzle-builder.ts';

function placement(part: Part) {
  const settings = part.delayTicks === undefined ? '' : ', delay ' + part.delayTicks + ' ticks';
  return PARTS[part.kind].name + ' near (' + part.x + ', ' + part.y + ')' + settings;
}

export function v2Hint(puzzle: Authored): string {
  const parts = [...puzzle.level.parts, ...puzzle.solution];
  const name = (id: string) => {
    const part = parts.find((candidate) => candidate.id === id)!;
    return PARTS[part.kind].name + ' at (' + part.x + ', ' + part.y + ')';
  };
  const wiring = (puzzle.solutionWires ?? [])
    .map(([from, to, port]) => name(from) + ' → ' + name(to) + (port ? ' ' + port.toUpperCase() : ''))
    .join('; ');
  return (
    puzzle.level.description +
    ' Every listed input and transmission is needed. Placement guide: ' +
    puzzle.solution.map(placement).join('; ') +
    '. Connections: ' +
    wiring +
    '.'
  );
}
