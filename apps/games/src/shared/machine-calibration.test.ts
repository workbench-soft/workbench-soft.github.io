import { it } from 'vitest';
import { bodies, type Part } from './machine.ts';
import { step } from './machine-physics.ts';
import { contacted } from './machine-contacts.ts';

it('calibrate domino geometry', () => {
  const good = [];
  for (let x = 490; x <= 620; x += 10) {
    for (let y = 250; y <= 360; y += 10) {
      const parts: Part[] = [
        { id: 'challenge-ball', kind: 'ball', x: 380, y: 100, a: 0 },
        { id: 'challenge-domino', kind: 'domino', x, y, a: 0 },
        { id: 'challenge-base', kind: 'beam', x, y: y + 40, a: 0 },
        { id: 'solution-ramp', kind: 'ramp', x: 430, y: 220, a: 0.5 },
      ];
      const live = bodies({ parts, links: [] });
      for (let tick = 0; tick < 360; tick++) {
        step(live, []);
        if (Math.abs(Math.sin(live[1].a)) > 0.8 && contacted(live, 'challenge-domino', 'ball')) {
          good.push([x, y, tick]);
          break;
        }
      }
    }
  }
  throw Error(JSON.stringify(good));
});
