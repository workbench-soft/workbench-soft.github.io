import { beforeAll, describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { applyEdit } from './machine-commands.ts';
import { contacted } from './machine-contacts.ts';
import { levelBlueprint, locked, reached } from './machine-levels.ts';
import { advanceRun, createRun } from './machine-run-lifecycle.ts';
import { referenceInputPlayer } from './machine-reference-inputs.ts';
import { loadRapier } from './spatial/rapier-load.ts';

// Chapter 12 missions run in the spatial world.
beforeAll(() => loadRapier());

describe('Authored engineering challenges', () => {
  for (const [i, puzzle] of AUTHORED.entries()) {
    it(puzzle.level.title + ' has a valid physical solution and requires the special mechanism', () => {
      const id = authoredId(i);
      const design = levelBlueprint(id);
      const initial = createRun(design);
      for (let tick = 0; tick < 600; tick++) {
        if (advanceRun(initial, design, id)) throw Error('Empty scene wins');
      }
      for (const part of puzzle.solution) {
        if (!applyEdit(design, id, { t: locked(part.id) ? 'edit' : 'put', part })) throw Error('Invalid inventory');
      }
      for (const [from, to, targetPort] of puzzle.solutionWires ?? []) {
        if (!applyEdit(design, id, { t: 'link', from, to, targetPort })) throw Error('Invalid solution wire');
      }
      for (const wire of design.links) {
        const incomplete = createRun(design);
        const remaining = { ...design, links: design.links.filter((l) => l !== wire) };
        const inputs = referenceInputPlayer(puzzle.solutionEvents, design.parts);
        for (let tick = 0; tick < 600; tick++) {
          inputs(incomplete, tick);
          if (advanceRun(incomplete, remaining, id)) throw Error('Missing wire wins');
        }
      }
      const live = createRun(design);
      const inputs = referenceInputPlayer(puzzle.solutionEvents, design.parts);
      let won = false;
      let nearest = Infinity;
      let pose = '';
      const goal = puzzle.level.goals[0];
      for (let tick = 0; tick < 900; tick++) {
        inputs(live, tick);
        const reachedGoal = advanceRun(live, design, id);
        const ball = live.find((part) => part.id === goal.id)!;
        if (goal.via && contacted(live, goal.id, goal.via)) {
          const d = Math.hypot(ball.x - goal.x, ball.y - goal.y);
          if (d < nearest) {
            nearest = d;
            pose = [ball.x, ball.y, ball.vx, ball.vy].map(Math.round).join(',');
          }
        }
        if (reachedGoal) {
          won = true;
          break;
        }
      }
      expect({ won, closest: won ? '' : pose }).toEqual({ won: true, closest: '' });
      expect(reached(id, createRun(design))).toBe(false);
    });
  }
});
