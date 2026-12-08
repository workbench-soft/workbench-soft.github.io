import assert from 'node:assert/strict';
import { describe, expect, it } from 'vitest';
import { advanceRun, createRun } from './machine-run-lifecycle.ts';
import { decodeSavedRun, serializeControlledRun } from './machine-run-checkpoint.ts';
import { restoreSavedRun } from './machine-run-restore.ts';
import { RunTimebase } from './machine-run-timebase.ts';
import { applySwitchEvent, type RunSwitchEvent } from './machine-run-switch-events.ts';
import { physicsCombinedEpisodeTrace } from './machine-physics-events.ts';
import { physicsResourceUsage } from './machine-physics-resources.ts';
import { activeSignals } from './machine-signals.ts';
import { completedGoals } from './machine-objectives.ts';
import type { Body } from './machine.ts';
import type { RoomRecord } from './machine-room-record.ts';
import { mechanismEvents, mechanismFixture, timedMissionFixture } from './machine-checkpoint-continuation-fixtures.ts';

type World = { live: Body[]; clock: RunTimebase };

function applyEvents(world: World, events: RunSwitchEvent[]) {
  for (const event of events.filter((e) => e.tick === world.clock.tick)) assert.ok(applySwitchEvent(world.live, event));
}

function advance(world: World, record: RoomRecord, events: RunSwitchEvent[]) {
  const next = world.clock.tick + 1;
  const targetUs = Math.ceil((next * 1_000_000) / 60);
  world.clock.accrue((targetUs - world.clock.timing().elapsedUs) / 1000);
  assert.equal(world.clock.availableSteps, 1);
  world.clock.tick++;
  const won = advanceRun(world.live, record.design, record.level);
  applyEvents(world, events);
  return won;
}

function compare(actual: World, reference: World) {
  expect(actual.live).toEqual(reference.live);
  expect([actual.clock.tick, actual.clock.runId]).toEqual([reference.clock.tick, reference.clock.runId]);
  expect(actual.clock.timing()).toEqual(reference.clock.timing());
  expect(activeSignals(actual.live)).toEqual(activeSignals(reference.live));
  expect(completedGoals(actual.live)).toEqual(completedGoals(reference.live));
  expect(physicsCombinedEpisodeTrace(actual.live, true)).toEqual(physicsCombinedEpisodeTrace(reference.live, true));
  expect(physicsResourceUsage(actual.live)).toEqual(physicsResourceUsage(reference.live));
}

async function reconstruct(record: RoomRecord, world: World, events: RunSwitchEvent[]): Promise<World> {
  const history = events.filter((event) => event.tick <= world.clock.tick);
  const encoded = await serializeControlledRun(record, world.clock, 7, history);
  const saved = decodeSavedRun(JSON.parse(JSON.stringify(encoded)));
  assert.ok(saved?.schemaVersion === 2, 'Expected durable versioned checkpoint');
  assert.equal(saved.controlRev, 7);
  assert.equal(saved.phase, 'paused');
  const live = await restoreSavedRun(saved, record);
  const clock = new RunTimebase();
  clock.restore(saved.runId, saved.tick, saved.elapsedMs, saved.timing);
  return { live, clock };
}

async function exercise(record: RoomRecord, events: RunSwitchEvent[], checkpoints: number[], limit: number) {
  const original = { live: createRun(record.design), clock: new RunTimebase() };
  original.clock.prepare();
  applyEvents(original, events);
  const restored: World[] = [];
  let won = false;
  for (let tick = 1; tick <= limit; tick++) {
    won = advance(original, record, events);
    for (const world of restored) {
      assert.equal(advance(world, record, events), won, 'Restored world must win at the exact same tick');
      if (won || tick % 30 === 0) compare(world, original);
    }
    if (checkpoints.includes(tick)) {
      assert.equal(won, false, 'Checkpoint must precede victory');
      const branch = await reconstruct(record, original, events);
      compare(branch, original);
      restored.push(branch);
    }
    if (won) break;
  }
  expect(restored).toHaveLength(checkpoints.length);
  for (const world of restored) compare(world, original);
  return { original, won };
}

describe('Independent live versus checkpoint continuation', () => {
  it('preserves real constraints, contacts and signal episodes across four reconstructions', async () => {
    const record: RoomRecord = { schemaVersion: 1, design: mechanismFixture(), level: -1, rev: 7, won: false };
    const { original, won } = await exercise(record, mechanismEvents, [30, 120, 181, 241], 360);
    expect(won).toBe(false);
    const trace = physicsCombinedEpisodeTrace(original.live, true);
    expect(trace.truncated).toBe(false);
    expect(trace.events.map((event) => event.type)).toContain('contact');
    expect(trace.events.map((event) => event.type)).toContain('signal-high');
    expect(physicsResourceUsage(original.live)?.constraints).toBeGreaterThanOrEqual(3);
  });

  it('preserves the actual authored timer mission victory and evidence at the same tick', async () => {
    const record: RoomRecord = { schemaVersion: 1, design: timedMissionFixture(), level: -62, rev: 7, won: false };
    const { original, won } = await exercise(record, [], [1, 60, 120, 125], 180);
    expect(won).toBe(true);
    expect(original.clock.tick).toBeGreaterThanOrEqual(132);
    expect(completedGoals(original.live)).toEqual([0]);
  });
});
