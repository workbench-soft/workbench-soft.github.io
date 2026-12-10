import { describe, expect, it } from 'vitest';
import { bodies, type Body } from './machine.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';
import { authoredId, AUTHORED } from './machine-authored.ts';
import { verifyAuthoredReference } from './machine-reference-verification.ts';
import { hashMissionRules } from './machine-mission-rule-digest.ts';
import { missionIssue } from './machine-mission-validation.ts';
import { WORLD_CONDITION_MISSIONS } from './machine-world-conditions-missions.ts';
import { replayRun } from './machine-replay.ts';
import { levelBlueprint } from './machine-levels.ts';
import { bindWorldConditions, worldConditions, worldConditionsOf } from './machine-world-conditions.ts';

function fall(level: { gravity?: number; airDensity?: number }, ticks = 30) {
  const live: Body[] = bodies({ parts: [part('ball', 'ball', 100, 100)], links: [] });
  bindWorldConditions(live, level);
  for (let tick = 0; tick < ticks; tick++) step(live, []);
  return live[0];
}

describe('G12 world conditions', () => {
  it('scales gravity and keeps the default world bit for bit', () => {
    expect(fall({}).y).toBe(fall({ gravity: 1, airDensity: 1 }).y);
    expect(fall({ gravity: 0 }).y).toBe(100);
    const half = fall({ gravity: 0.5 }).y - 100;
    const full = fall({}).y - 100;
    expect(half / full).toBeCloseTo(0.5, 1);
    expect(fall({ gravity: 2 }).y - 100).toBeGreaterThan(full * 1.9);
  });

  it('adds drag with air density and stays deterministic', () => {
    expect(fall({ airDensity: 2 }, 120).vy).toBeLessThan(fall({}, 120).vy);
    expect(fall({ airDensity: 0 }, 120).vy).toBeGreaterThan(fall({}, 120).vy);
    expect(fall({ gravity: 0.4, airDensity: 1.6 }, 90)).toEqual(fall({ gravity: 0.4, airDensity: 1.6 }, 90));
  });

  it('rejects values outside 0 to 2 in mission validation', () => {
    const [puzzle] = WORLD_CONDITION_MISSIONS;
    for (const bad of [-0.1, 2.01, Number.NaN, Infinity]) {
      expect(missionIssue({ ...puzzle, level: { ...puzzle.level, gravity: bad } })).toBe('invalid gravity');
      expect(missionIssue({ ...puzzle, level: { ...puzzle.level, airDensity: bad } })).toBe('invalid air density');
    }
    expect(missionIssue(puzzle)).toBeUndefined();
    expect(() => worldConditions({ gravity: 3 })).toThrow('invalid gravity');
  });

  it('puts the conditions in the mission revision', async () => {
    const { level } = WORLD_CONDITION_MISSIONS[0];
    expect(await hashMissionRules(level)).not.toBe(await hashMissionRules({ ...level, gravity: 1 }));
    expect(await hashMissionRules({ ...level, gravity: undefined })).toBe(
      await hashMissionRules({ ...level, gravity: undefined, title: 'Renamed' }),
    );
  });

  it('wins the lessons only under their own conditions, and the replay keeps them', async () => {
    for (const puzzle of WORLD_CONDITION_MISSIONS) {
      const id = authoredId(AUTHORED.indexOf(puzzle as (typeof AUTHORED)[number]));
      const result = await verifyAuthoredReference(id);
      expect({ title: puzzle.level.title, won: result.won }).toEqual({ title: puzzle.level.title, won: true });
      const live = replayRun(levelBlueprint(id), id, 5);
      expect(worldConditionsOf(live)).toEqual(worldConditions(puzzle.level));
    }
  });
});
