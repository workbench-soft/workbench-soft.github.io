import { describe, expect, it } from 'vitest';
import { bodies, type Part } from './machine.ts';
import { getLevel } from './machine-levels.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';
import { recordRouteIds } from './machine-route-identity.ts';
import { deliveryChecks } from './machine-delivery-checks.ts';

describe('First campaign delivery without hidden placement zones', () => {
  const level = getLevel(-165)!;
  const goal = level.goals[0];
  const ramps: Part[] = [
    { id: 'player-a', kind: 'ramp', x: 290, y: 270, a: 0.04 },
    { id: 'player-b', kind: 'ramp', x: 453, y: 295, a: -0.12 },
  ];

  it('requires two distinct contacts and the receiver, not reference coordinates or part creation order', () => {
    expect(level.evidenceRoles).toBeUndefined();
    const live = bodies({ parts: [...level.parts, ...ramps.toReversed()], links: [] });
    const ball = live[0];
    const [second, first] = live.slice(1);
    ball.x = goal.x;
    ball.y = goal.y;
    expect(evaluateLevelGoals(level, live)).toBe(false);
    expect(deliveryChecks(live)).toEqual([{ index: 0, kind: 'ramp', contacted: 0, required: 2, receiver: true }]);

    recordRouteIds(live, ball.id, [first, first]);
    expect(evaluateLevelGoals(level, live)).toBe(false);
    expect(deliveryChecks(live)?.[0]).toMatchObject({ contacted: 1, receiver: true });

    recordRouteIds(live, ball.id, [second]);
    ball.x = goal.x + 100;
    expect(evaluateLevelGoals(level, live)).toBe(false);
    expect(deliveryChecks(live)?.[0]).toMatchObject({ contacted: 2, receiver: false });

    ball.x = goal.x;
    expect(evaluateLevelGoals(level, live)).toBe(true);
    expect(deliveryChecks(live)?.[0]).toMatchObject({ contacted: 2, receiver: true });
  });

  it('does not carry contact evidence into a new run', () => {
    const live = bodies({ parts: [...level.parts, ...ramps], links: [] });
    recordRouteIds(live, live[0].id, live.slice(1));
    const reset = bodies({ parts: [...level.parts, ...ramps], links: [] });
    reset[0].x = goal.x;
    reset[0].y = goal.y;
    expect(evaluateLevelGoals(level, reset)).toBe(false);
    expect(deliveryChecks(reset)?.[0].contacted).toBe(0);
  });
});
