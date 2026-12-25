import { describe, expect, it } from 'vitest';
import { bootstrapFork } from '../../worker/machine-private-fork.ts';
import { generatedAdmissionIssue } from '../../worker/machine-generated-admission.ts';
import { blueprintForkPayload } from './machine-blueprint-backup.ts';
import { getLevel, isLevel, levelBlueprint } from './machine-levels.ts';
import { request, setup } from './machine-private-fork-fixture.ts';
import { roundLevel } from './machine-room-round-migrate.ts';
import { isSeededLevel, levelSeed } from './machine-seeded-id.ts';
import { isV2Level, V2_COUNT, V2_END, v2LevelId } from './machine-v2-id.ts';
import { isV3Level, V3_COUNT, V3_END, V3_START, v3LevelId, v3Seed } from './machine-v3-id.ts';

describe('W17 CH07 wall board IDs', () => {
  it('starts after the last V2 seed and shares none', () => {
    expect([v2LevelId(V2_COUNT), V3_START]).toEqual([V2_END, V2_END - 1]);
    expect([isV2Level(V3_START), isV3Level(V2_END)]).toEqual([false, false]);
    for (const seed of [1, 2, V3_COUNT]) expect(v3Seed(v3LevelId(seed))).toBe(seed);
    expect([levelSeed(V2_END), levelSeed(V3_START), levelSeed(-2)]).toEqual([V2_COUNT, 1, null]);
  });

  it('refuses numbers outside the catalogue', () => {
    for (const seed of [0, -1, 1.5, NaN, V3_COUNT + 1]) expect(() => v3LevelId(seed)).toThrow('v3-seed-invalid');
    expect(() => v3Seed(V3_END - 1)).toThrow('v3-id-invalid');
    for (const id of [V3_END - 1, V3_START - 0.5, '1', null]) expect(isSeededLevel(id)).toBe(false);
    expect([isLevel(V3_END), isLevel(V3_END - 1)]).toEqual([true, false]);
    expect(getLevel(V3_END - 1)).toBeUndefined();
  });

  it.each([1, 2, 3, V3_COUNT])('opens wall board %i as an online workshop', async (seed) => {
    const level = v3LevelId(seed);
    expect(await generatedAdmissionIssue(level)).toBeUndefined();
    const design = levelBlueprint(level);
    const payload = blueprintForkPayload({
      schemaVersion: 1,
      catalogVersion: 1,
      name: 'Walls',
      savedAt: 1,
      level,
      design,
    });
    const { members, session } = await setup();
    expect((await bootstrapFork(request(payload), members, session)).status).toBe(201);
    expect(session.record).toMatchObject({ level, design });
    expect(await roundLevel(level)).toMatchObject({ id: level, seed, identity: { missionId: level } });
  });
});
