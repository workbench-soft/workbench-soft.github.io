import { describe, expect, it } from 'vitest';
import { exampleScene, worksWith } from './part-works-with.ts';
import { genreGoalLabel, genreGoalRules } from './genre-goal-copy.ts';
import { objectiveRows } from './objective-model.ts';
import type { Level } from '../shared/machine-level-types.ts';

describe('G14 card and goal text', () => {
  it('lists declared and mission pairings, strongest first', () => {
    expect(worksWith('conveyor').slice(0, 2).toSorted()).toEqual(['ball', 'crate']);
    expect(worksWith('crate')).toContain('conveyor');
    expect(worksWith('ball').length).toBeLessThanOrEqual(5);
  });

  it('builds an example where a ball meets a fixed part', () => {
    expect(exampleScene('ramp').map((part) => part.kind)).toEqual(['ramp', 'ball']);
    expect(exampleScene('crate').map((part) => part.kind)).toEqual(['crate', 'beam']);
  });

  it('labels and explains the new goals in the player language', () => {
    expect(genreGoalLabel({ kind: 'pop' }, 'ru')).toBe('Лопнуть');
    expect(genreGoalLabel({ kind: 'deliver' }, 'ru')).toBeUndefined();
    const fill = { kind: 'fill', id: 'b', x: 0, y: 0, count: 3, holdTicks: 30 } as const;
    expect(genreGoalRules(fill, 'en')).toEqual([
      'Get 3 loose parts inside this container.',
      'The condition must hold for 30 ticks in a row.',
    ]);
    expect(genreGoalRules({ kind: 'protect', id: 'v', x: 0, y: 0 }, 'de')[0]).toContain('zerbrochen');
    const level = { title: '', description: '', budget: 0, parts: [], goals: [fill] } as Level;
    expect(objectiveRows(level, [], false)[0].label.startsWith('Fill')).toBe(true);
  });
});
