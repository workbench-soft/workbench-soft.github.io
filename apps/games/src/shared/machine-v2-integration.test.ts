import { describe, expect, it } from 'vitest';
import { V2_START, V2_END, v2LevelId } from './machine-v2-id.ts';
import { V3_END } from './machine-v3-id.ts';
import { generateV2 } from './machine-v2-generator.ts';
import { getLevel, isLevel, levelBlueprint } from './machine-levels.ts';
import { generatedReference, verifyGeneratedReference } from './machine-generated-reference.ts';
import { verifyReference } from './machine-reference-verification.ts';
import { decodeBackup } from './machine-blueprint-backup.ts';
import { forkRecord } from './machine-fork-design.ts';
import { isRoomRecord } from './machine-room-record.ts';
import { completeMission, decodeCampaign, emptyCampaign } from './machine-campaign-ledger.ts';
import { currentMissionProgressIdentity } from './machine-mission-progress.ts';
import { newDraft, decodeDraft } from '../kinetic/local-draft-record.ts';
import { deviceCompletion, migrateDeviceHistory } from '../kinetic/personal-progress-record.ts';

describe('W06 separate generated namespace integration', () => {
  it('recognizes only allocated V2 IDs without admitting adjacent unused gaps', () => {
    for (const id of [V2_START, v2LevelId(101), V2_END]) {
      expect(isLevel(id)).toBe(true);
      const reference = generatedReference(id);
      expect(reference?.namespace).toBe('v2');
      expect(reference?.puzzle.level).toEqual(getLevel(id));
    }
    for (const id of [V2_START + 1, V3_END - 1, V2_START - 0.5]) {
      expect(isLevel(id)).toBe(false);
      expect(getLevel(id)).toBeUndefined();
      expect(generatedReference(id)).toBeUndefined();
    }
    // The next number is the first wall board, never another V2 seed.
    expect(generatedReference(V2_END - 1)?.namespace).toBe('v3');
  });

  it('reports generator version and user seed independently of the internal numeric ID', async () => {
    const id = v2LevelId(101);
    const reference = generateV2(id);
    const result = await verifyGeneratedReference(id);
    expect(result).toMatchObject({ generatorVersion: 2, namespace: 'v2', seed: 101, missionId: id });
    expect(result.won).toBe(true);
    expect(result.traceTruncated).toBe(false);
    expect(result.metadata).toEqual(reference.metadata);
    expect(await verifyGeneratedReference(id)).toEqual(result);
  });

  it('accepts player UUIDs instead of reference recipe IDs for movable mechanisms', async () => {
    const puzzle = structuredClone(generateV2(V2_START));
    expect(puzzle.solution.length).toBeGreaterThan(0);
    const ids = new Map(puzzle.solution.map((part) => [part.id, crypto.randomUUID()]));
    for (const part of puzzle.solution) part.id = ids.get(part.id)!;
    for (const wire of puzzle.solutionWires ?? []) {
      wire[0] = ids.get(wire[0]) ?? wire[0];
      wire[1] = ids.get(wire[1]) ?? wire[1];
    }
    const result = await verifyReference(V2_START, puzzle);
    expect(result.won).toBe(true);
    expect(result.traceTruncated).toBe(false);
  });

  it('round trips V2 blueprints, drafts and earned identities without remapping legacy progress', async () => {
    const level = v2LevelId(101);
    const backup = decodeBackup({
      schemaVersion: 1,
      catalogVersion: 1,
      name: 'V2 draft',
      savedAt: 1,
      level,
      design: levelBlueprint(level),
    });
    expect(decodeBackup(JSON.parse(JSON.stringify(backup)))).toEqual(backup);
    const draft = newDraft(backup, 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa');
    expect(decodeDraft(JSON.parse(JSON.stringify(draft)))).toEqual(draft);
    const fork = forkRecord(backup);
    expect(fork?.level).toBe(level);
    expect(isRoomRecord(fork)).toBe(true);
    const identity = await currentMissionProgressIdentity(level);
    const ledger = completeMission(completeMission(emptyCampaign(), 3), level, identity);
    expect(decodeCampaign(JSON.parse(JSON.stringify(ledger)))).toEqual(ledger);
    expect(ledger.completed).toEqual([3, level]);
    expect(deviceCompletion(level, 'room-credit').level).toBe(level);
    expect(migrateDeviceHistory(JSON.stringify([1, -2, level])).map((credit) => credit.level)).toEqual([3, -2, level]);
  });
});
