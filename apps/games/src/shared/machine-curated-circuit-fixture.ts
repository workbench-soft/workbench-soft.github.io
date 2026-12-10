import { bindWorldConditions } from './machine-world-conditions.ts';
import { bodies, type Blueprint, type Part } from './machine.ts';
import { makeConnection } from './machine-wires.ts';
import { step } from './machine-physics.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';
import { contacted } from './machine-contacts.ts';
import { physicsCombinedEpisodeTrace } from './machine-physics-events.ts';
import type { CuratedMission } from './machine-curated-types.ts';

export function circuitDesign(puzzle: CuratedMission, transform: (p: Part, index: number) => Part = (p) => p) {
  const design: Blueprint = {
    parts: structuredClone([...puzzle.level.parts, ...puzzle.solution.map(transform)]),
    links: [],
  };
  for (const [from, to, port] of puzzle.solutionWires ?? []) {
    const a = design.parts.find((p) => p.id === from)!;
    const b = design.parts.find((p) => p.id === to)!;
    const link = makeConnection(a, b, design.links, -1, 'link-' + design.links.length, design.parts, port);
    if (!link) throw Error('Invalid reference connection: ' + from + ' → ' + to);
    design.links.push(link);
  }
  return design;
}

// Executes the production Planck step and objective evaluator. Publication also
// runs each entry through the authoritative edit/run reference corpus.
export function runCircuit(puzzle: CuratedMission, design: Blueprint, maxTicks = 900) {
  const live = bodies(design);
  bindWorldConditions(live, puzzle.level);
  let tick = 0;
  let won = false;
  while (tick < maxTicks && !won) {
    tick++;
    step(live, design.links);
    won = evaluateLevelGoals(puzzle.level, live, (id, kind) => contacted(live, id, kind));
  }
  return {
    won,
    tick,
    failure: won ? undefined : { blueprint: design, events: physicsCombinedEpisodeTrace(live).events.slice(-24) },
  };
}
