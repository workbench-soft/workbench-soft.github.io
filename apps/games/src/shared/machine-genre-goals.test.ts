import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint, type Body } from './machine.ts';
import type { Goal, Level } from './machine-level-types.ts';
import { markState } from './machine-part-state.ts';
import { genreGoalMet } from './machine-genre-goals.ts';
import { genreGoalIssue } from './machine-genre-goal-types.ts';
import { evaluateLevelGoals } from './machine-objectives.ts';
import { beginEventTick } from './machine-physics-events.ts';
import { step } from './machine-physics.ts';

const design: Blueprint = {
  parts: [
    { id: 'candle', kind: 'peg', x: 0, y: 0, a: 0 },
    { id: 'bucket', kind: 'crate', x: 300, y: 300, a: 0 },
    { id: 'ball', kind: 'ball', x: 300, y: 300, a: 0 },
    { id: 'plank', kind: 'beam', x: 500, y: 100, a: 0 },
  ],
  links: [],
};
const goal = (kind: Goal['kind'], id: string, extra: Partial<Goal> = {}): Goal => ({ kind, id, x: 0, y: 0, ...extra });
const tick = (live: Body[], count = 1) => {
  for (let i = 0; i < count; i++) beginEventTick(live);
};

describe('G14 goals', () => {
  it('reads states for light, pop, explode, break, cut and state goals', () => {
    const live = bodies(design);
    const pairs = [
      ['light', 'lit'],
      ['pop', 'popped'],
      ['explode', 'exploded'],
      ['break', 'broken'],
      ['cut', 'cut'],
    ] as const;
    for (const [kind, state] of pairs) {
      const g = goal(kind, 'candle');
      expect(genreGoalMet(g, live)).toBe(false);
      markState(live, 'candle', state);
      expect(genreGoalMet(g, live)).toBe(true);
    }
    expect(genreGoalMet(goal('state', 'candle', { state: 'on' }), live)).toBe(false);
    expect(genreGoalMet(goal('deliver', 'candle'), live)).toBeUndefined();
  });

  it('counts bodies inside a container, launches past a mark and reaches a zone', () => {
    const live = bodies(design);
    expect(genreGoalMet(goal('fill', 'bucket', { count: 1 }), live)).toBe(true);
    expect(genreGoalMet(goal('fill', 'bucket', { count: 2 }), live)).toBe(false);
    expect(genreGoalMet(goal('launch', 'ball', { y: 350 }), live)).toBe(true);
    expect(genreGoalMet(goal('launch', 'ball', { y: 250 }), live)).toBe(false);
    expect(genreGoalMet(goal('reach', 'ball', { x: 320, y: 310 }), live)).toBe(true);
  });

  it('waits for hold and delay ticks, and protect fails once the state happens', () => {
    const live = bodies(design);
    const balance = goal('balance', 'plank', { holdTicks: 10 });
    expect(genreGoalMet(balance, live)).toBe(false);
    tick(live, 10);
    expect(genreGoalMet(balance, live)).toBe(true);
    const guard = goal('protect', 'ball', { afterTicks: 20 });
    expect(genreGoalMet(guard, live)).toBe(false);
    tick(live, 10);
    expect(genreGoalMet(guard, live)).toBe(true);
    markState(live, 'ball', 'broken');
    expect(genreGoalMet(guard, live)).toBe(false);
  });

  it('wins a level only when the combined goals all hold', () => {
    const level: Level = {
      title: 't',
      description: 'd',
      budget: 0,
      parts: design.parts,
      goals: [goal('light', 'candle'), goal('removed', 'plank')],
    };
    const live = bodies(design);
    step(live, []);
    markState(live, 'candle', 'lit');
    expect(evaluateLevelGoals(level, live)).toBe(false);
    markState(live, 'plank', 'gone');
    expect(evaluateLevelGoals(level, live)).toBe(true);
  });

  it('rejects invalid genre fields', () => {
    expect(genreGoalIssue(goal('fill', 'bucket', { count: 3 }))).toBeUndefined();
    expect(genreGoalIssue(goal('pop', 'b', { count: 3 }))).toBe('invalid goal count');
    expect(genreGoalIssue(goal('state', 'b'))).toBe('missing goal state');
    expect(genreGoalIssue(goal('state', 'b', { state: 'melted' as never }))).toBe('invalid goal state');
    expect(genreGoalIssue(goal('deliver', 'b', { holdTicks: 5 }))).toBe('goal ticks need a genre goal');
    expect(genreGoalIssue(goal('balance', 'b', { holdTicks: -1 }))).toBe('invalid goal ticks');
  });
});
