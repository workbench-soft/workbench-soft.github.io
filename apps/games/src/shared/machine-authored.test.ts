import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { applyEdit } from './machine-commands.ts';
import { contacted } from './machine-contacts.ts';
import { getLevel, levelBlueprint, reached } from './machine-levels.ts';
import { bodies as plainBodies, type Blueprint } from './machine.ts';
import { bindWorldConditions } from './machine-world-conditions.ts';
import { step } from './machine-physics.ts';
import { referenceInputPlayer } from './machine-reference-inputs.ts';

describe('Authored engineering challenges', () => {
  for (const [i, puzzle] of AUTHORED.entries()) {
    it(puzzle.level.title + ' has a valid physical solution and requires the special mechanism', () => {
      const id = authoredId(i);
      const bodies = (design: Blueprint) => {
        const live = plainBodies(design);
        bindWorldConditions(live, getLevel(id));
        return live;
      };
      const design = levelBlueprint(id);
      const initial = bodies(design);
      for (let tick = 0; tick < 600; tick++) {
        step(initial, []);
        if (reached(id, initial, (part, kind) => contacted(initial, part, kind))) throw Error('Empty scene wins');
      }
      for (const part of puzzle.solution) {
        if (!applyEdit(design, id, { t: 'put', part })) throw Error('Invalid inventory');
      }
      for (const [from, to, targetPort] of puzzle.solutionWires ?? []) {
        if (!applyEdit(design, id, { t: 'link', from, to, targetPort })) throw Error('Invalid solution wire');
      }
      for (const wire of design.links) {
        const incomplete = bodies(design);
        const remaining = design.links.filter((l) => l !== wire);
        const inputs = referenceInputPlayer(puzzle.solutionEvents, design.parts);
        for (let tick = 0; tick < 600; tick++) {
          inputs(incomplete, tick);
          step(incomplete, remaining);
          if (reached(id, incomplete, (part, kind) => contacted(incomplete, part, kind)))
            throw Error('Missing wire wins');
        }
      }
      const live = bodies(design);
      const inputs = referenceInputPlayer(puzzle.solutionEvents, design.parts);
      let won = false;
      let nearest = Infinity;
      let pose = '';
      const goal = puzzle.level.goals[0];
      for (let tick = 0; tick < 900; tick++) {
        inputs(live, tick);
        step(live, design.links);
        const ball = live.find((part) => part.id === goal.id)!;
        if (goal.via && contacted(live, goal.id, goal.via)) {
          const d = Math.hypot(ball.x - goal.x, ball.y - goal.y);
          if (d < nearest) {
            nearest = d;
            pose = [ball.x, ball.y, ball.vx, ball.vy].map(Math.round).join(',');
          }
        }
        if (reached(id, live, (part, kind) => contacted(live, part, kind))) {
          won = true;
          break;
        }
      }
      expect({ won, closest: won ? '' : pose }).toEqual({ won: true, closest: '' });
      expect(reached(id, bodies(design))).toBe(false);
    });
  }
});
