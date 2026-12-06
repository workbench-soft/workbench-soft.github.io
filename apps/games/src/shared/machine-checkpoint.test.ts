import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { activeSignals } from './machine-signals.ts';
import { advanceRun, replayRun } from './machine-replay.ts';
import { blueprintHash, decodeCheckpoint, matchesCheckpoint, REPLAY_ENGINE } from './machine-checkpoint.ts';
import type { RoomRecord } from './machine-room-record.ts';

const runId = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';

function circuit(): Blueprint {
  const design: Blueprint = {
    parts: [
      { id: 'trigger', kind: 'ball', x: 170, y: 80, a: 0 },
      { id: 'sensor', kind: 'sensor', x: 170, y: 130, a: 0 },
      { id: 'relay', kind: 'timer', x: 270, y: 90, a: 0 },
      { id: 'wheel', kind: 'switchedWheel', x: 550, y: 200, a: 0 },
    ],
    links: [],
  };
  expect(applyEdit(design, -1, { t: 'link', from: 'sensor', to: 'relay' }, () => 'wire-a')).toBe(true);
  expect(applyEdit(design, -1, { t: 'link', from: 'relay', to: 'wheel' }, () => 'wire-b')).toBe(true);
  return design;
}

describe('Kinetic replay checkpoints', () => {
  it('reconstructs timer state, angular velocity and contact-driven signals across multiple checkpoints', () => {
    const design = circuit();
    const live = bodies(design);
    let previous = 0;
    for (const tick of [1, 20, 40, 80, 120]) {
      for (let i = previous; i < tick; i++) advanceRun(live, design, -1);
      previous = tick;
      const resumed = replayRun(design, -1, tick);
      expect(resumed).toEqual(live);
      expect(activeSignals(resumed)).toEqual(activeSignals(live));
      const reference = replayRun(design, -1, tick + 20);
      for (let i = 0; i < 20; i++) advanceRun(resumed, design, -1);
      expect(resumed).toEqual(reference);
      expect(activeSignals(resumed)).toEqual(activeSignals(reference));
    }
    expect(activeSignals(live)).toContain('wheel');
    expect(live[3].spin).toBeCloseTo(-2.4);
  });

  it('binds checkpoints to the exact ordered design and authoritative revision', async () => {
    const record: RoomRecord = { schemaVersion: 1, design: circuit(), rev: 8, level: -1, won: false };
    const checkpoint = {
      schemaVersion: 1,
      engine: REPLAY_ENGINE,
      runId,
      revision: 8,
      blueprintHash: await blueprintHash(record),
      tick: 80,
      elapsedMs: 1400,
      phase: 'paused',
    } as const;
    expect(decodeCheckpoint(checkpoint)).toEqual(checkpoint);
    expect(await matchesCheckpoint(checkpoint, record)).toBe(true);
    expect(await matchesCheckpoint(checkpoint, { ...record, rev: 9 })).toBe(false);
    expect(await matchesCheckpoint(checkpoint, { ...record, won: true })).toBe(false);
    const changed = structuredClone(record);
    changed.design.parts[0].x++;
    expect(await matchesCheckpoint(checkpoint, changed)).toBe(false);
  });

  it('rejects incompatible versions, invalid timers, malformed IDs and unbounded replay', () => {
    const checkpoint = {
      schemaVersion: 1,
      engine: REPLAY_ENGINE,
      runId,
      revision: 8,
      blueprintHash: 'a'.repeat(64),
      tick: 100,
      elapsedMs: 1700,
      phase: 'paused',
    };
    for (const change of [
      { engine: 'old' },
      { schemaVersion: 2 },
      { tick: 7201 },
      { elapsedMs: -1 },
      { runId: 'invalid' },
      { phase: 'timeout' },
    ]) {
      expect(decodeCheckpoint({ ...checkpoint, ...change })).toBeUndefined();
    }
    expect(() => replayRun(circuit(), -1, 7201)).toThrow('Invalid replay tick');
  });
});
