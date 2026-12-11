import { bodies, type Part } from './machine.ts';
import type { CuratedMission } from './machine-curated-types.ts';
import { step } from './machine-physics.ts';
import { makeConnection } from './machine-wires.ts';
import { contacted } from './machine-contacts.ts';
import { completedGoals, evaluateLevelGoals } from './machine-objectives.ts';
import { physicsEpisodeTrace } from './machine-physics-events.ts';
import { bindLevelTerrain } from './machine-terrain-physics.ts';
import { bindWorldConditions } from './machine-world-conditions.ts';

export function runPhysical(
  puzzle: CuratedMission,
  solution: Part[] = puzzle.solution,
  omittedLink = -1,
  maxTicks = 900,
) {
  const design = {
    parts: [...puzzle.level.parts, ...solution].map((part) => ({ ...part })),
    links: [] as ReturnType<typeof makeConnection>[],
  };
  for (const [index, [from, to, targetPort]] of (puzzle.solutionWires ?? []).entries()) {
    if (index === omittedLink) continue;
    const a = design.parts.find((part) => part.id === from);
    const b = design.parts.find((part) => part.id === to);
    if (!a || !b) continue;
    const links = design.links.filter((link) => link !== undefined);
    const link = makeConnection(a, b, links, -1, 'reference-' + index, design.parts, targetPort);
    if (!link) throw Error('Invalid reference connection: ' + from + ' to ' + to);
    design.links.push(link);
  }
  const links = design.links.filter((link) => link !== undefined);
  const live = bodies({ parts: design.parts, links });
  bindLevelTerrain(live, puzzle.level);
  bindWorldConditions(live, puzzle.level);
  let tick = 0;
  let won = false;
  while (!won && tick < maxTicks) {
    tick++;
    step(live, links);
    won = evaluateLevelGoals(puzzle.level, live, (id, kind) => contacted(live, id, kind));
  }
  return {
    won,
    tick,
    goals: completedGoals(live),
    trace: physicsEpisodeTrace(live),
    poses: live.map(({ id, x, y, a, vx, vy, spin }) => ({ id, x, y, a, vx, vy, spin })),
  };
}
