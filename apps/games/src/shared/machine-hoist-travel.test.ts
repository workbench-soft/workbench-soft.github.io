import { describe, expect, it } from 'vitest';
import { applyEdit } from './machine-commands.ts';
import { bodies, PARTS, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';
import { physicsResourceUsage } from './machine-physics-resources.ts';
import { reservePhysicsResources } from './machine-resource-budget.ts';

describe('W03 high-ratio pulley travel stops', () => {
  it.each(['ratioLift', 'tripleLift', 'slackRatioLift'] as const)(
    'keeps %s from paying out cable once the other load hits its sheave',
    (kind) => {
      const design: Blueprint = {
        parts: [
          part('block', kind, 480, 100),
          part('weight', 'weight', 432, 275),
          part('ledge', 'shortBeam', 528, 305),
          part('ball', 'ball', 528, 275),
        ],
        links: [],
      };
      expect(applyEdit(design, -1, { t: 'link', from: 'block', to: 'weight' }, () => 'left')).toBe(true);
      expect(applyEdit(design, -1, { t: 'link', from: 'block', to: 'ball' }, () => 'right')).toBe(true);
      const spec = PARTS[kind];
      const ratio = spec.hoistRatio!;
      const capacity = 175 * (1 + ratio) + (spec.hoistSlack ?? 0);
      function simulate() {
        const items = bodies(design);
        const weight = items[1];
        const ball = items[3];
        let peak = 0;
        let stretch = 0;
        for (let tick = 0; tick < 300; tick++) {
          step(items, design.links);
          stretch =
            Math.hypot(weight.x - 432, weight.y - 100) + ratio * Math.hypot(ball.x - 528, ball.y - 100) - capacity;
          peak = Math.max(peak, stretch);
        }
        expect(ball.y).toBeLessThan(145);
        expect(peak).toBeLessThan(6);
        expect(stretch).toBeLessThan(1);
        expect(physicsResourceUsage(items)).toEqual(reservePhysicsResources(design));
        expect(physicsResourceUsage(items)?.constraints).toBe(3);
        return items;
      }
      expect(simulate()).toEqual(simulate());
    },
  );
});
