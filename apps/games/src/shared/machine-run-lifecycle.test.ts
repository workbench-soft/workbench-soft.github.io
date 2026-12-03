import { describe, expect, it } from 'vitest';
import { createRun, advanceRun, serializeRun } from './machine-run-lifecycle.ts';
import { replayRun } from './machine-replay.ts';
import { physicsEventTrace } from './machine-physics-events.ts';
import { decodeCheckpoint, matchesCheckpoint, RUN_BUDGET_MS } from './machine-checkpoint.ts';
import type { RoomRecord } from './machine-room-record.ts';

const runId = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';

function room(): RoomRecord {
  return {
    schemaVersion: 1,
    level: -1,
    rev: 3,
    won: false,
    design: {
      parts: [
        { id: 'ball', kind: 'ball', x: 400, y: 100, a: 0 },
        { id: 'beam', kind: 'beam', x: 400, y: 300, a: 0 },
      ],
      links: [],
    },
  };
}

describe('W02 shared run lifecycle', () => {
  it('creates independent runs and reconstructs both poses and event history', async () => {
    const record = room();
    const live = createRun(record.design);
    for (let i = 0; i < 120; i++) advanceRun(live, record.design, record.level);
    const saved = await serializeRun(record, { runId, tick: 120, elapsedMs: 2000 });
    expect(decodeCheckpoint(saved)).toEqual(saved);
    expect(await matchesCheckpoint(saved!, record)).toBe(true);
    const restored = replayRun(record.design, record.level, saved!.tick);
    expect(restored).toEqual(live);
    expect(physicsEventTrace(restored)).toEqual(physicsEventTrace(live));
    expect(physicsEventTrace(live).events.length).toBeGreaterThan(0);
    const reset = createRun(record.design);
    expect(reset[0].y).toBe(100);
    expect(physicsEventTrace(reset).tick).toBe(0);
    expect(record.design.parts[0].y).toBe(100);
    advanceRun(restored, record.design, record.level);
    advanceRun(live, record.design, record.level);
    expect(restored).toEqual(live);
    expect(physicsEventTrace(restored)).toEqual(physicsEventTrace(live));
  });

  it('preserves checkpoint wire format and terminal-state rules', async () => {
    const record = room();
    const position = { runId, tick: 0, elapsedMs: 0 };
    expect(await serializeRun(record, { tick: 0, elapsedMs: 0 })).toBeUndefined();
    expect(await serializeRun({ ...record, won: true }, position)).toBeUndefined();
    const timeout = await serializeRun(record, { ...position, elapsedMs: RUN_BUDGET_MS });
    expect(timeout?.phase).toBe('timeout');
    expect(decodeCheckpoint(timeout)).toEqual(timeout);
    expect(await matchesCheckpoint(timeout!, { ...record, rev: record.rev + 1 })).toBe(false);
  });
});
