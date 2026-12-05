import { describe, expect, it } from 'vitest';
import { blueprintHash, decodeCheckpoint, matchesCheckpoint, REPLAY_ENGINE } from './machine-checkpoint.ts';
import { getLevel, levelBlueprint } from './machine-levels.ts';
import { serializeRun } from './machine-run-lifecycle.ts';
import type { RoomRecord } from './machine-room-record.ts';
import { V2_START } from './machine-v2-id.ts';

describe('W02 mission-bound checkpoint identity', () => {
  it.each([-2, V2_START])('binds checkpoint %s to rules while preserving presentation changes', async (id) => {
    const level = getLevel(id)!;
    const record: RoomRecord = { schemaVersion: 1, level: id, design: levelBlueprint(id), rev: 4, won: false };
    const saved = (await serializeRun(record, {
      runId: 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',
      tick: 12,
      elapsedMs: 200,
    }))!;
    expect(await matchesCheckpoint(saved, record)).toBe(true);
    const oldBudget = level.budget;
    const oldTitle = level.title;
    const oldWelds = level.welds;
    try {
      level.title = 'Renamed';
      expect(await blueprintHash(record)).toBe(saved.blueprintHash);
      level.budget = oldBudget + 1;
      expect(await matchesCheckpoint(saved, record)).toBe(false);
      level.budget = oldBudget;
      level.welds = (oldWelds ?? 0) + 1;
      expect(await matchesCheckpoint(saved, record)).toBe(false);
    } finally {
      level.budget = oldBudget;
      level.title = oldTitle;
      if (oldWelds === undefined) delete level.welds;
      else level.welds = oldWelds;
    }
    expect(await matchesCheckpoint(saved, record)).toBe(true);
  });

  it('rejects an earlier engine even if the current design hash is supplied', async () => {
    const record: RoomRecord = { schemaVersion: 1, level: -1, design: { parts: [], links: [] }, rev: 0, won: false };
    const saved = (await serializeRun(record, {
      runId: 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',
      tick: 0,
      elapsedMs: 0,
    }))!;
    expect(saved.engine).toBe(REPLAY_ENGINE);
    expect(decodeCheckpoint(saved)).toEqual(saved);
    const previous = { ...saved, engine: 'kinetic-planck-1.5.1-replay-v29-w02-rule-bound-checkpoints' };
    expect(decodeCheckpoint(previous)).toBeUndefined();
    expect(await matchesCheckpoint(previous as typeof saved, record)).toBe(false);
  });
});
