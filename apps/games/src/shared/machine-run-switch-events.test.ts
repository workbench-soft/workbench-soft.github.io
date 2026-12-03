import { describe, expect, it } from 'vitest';
import { bodies, type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { applySwitchEvent, decodeSwitchEvents, MAX_SWITCH_EVENTS } from './machine-run-switch-events.ts';
import { activeSignals } from './machine-signals.ts';
import { step } from './machine-physics.ts';
import { replayRun } from './machine-replay.ts';
import { serializeRun } from './machine-run-lifecycle.ts';
import { decodeCheckpoint, matchesCheckpoint } from './machine-checkpoint.ts';
import type { RoomRecord } from './machine-room-record.ts';

function circuit(): Blueprint {
  const design: Blueprint = {
    parts: [
      part('switch', 'manualSwitch', 100, 100),
      { ...part('timer', 'adjustableTimer', 300, 100), delayTicks: 3 },
      part('wheel', 'switchedWheel', 500, 100),
    ],
    links: [],
  };
  expect(applyEdit(design, -1, { t: 'link', from: 'switch', to: 'timer' }, () => 'a')).toBe(true);
  expect(applyEdit(design, -1, { t: 'link', from: 'timer', to: 'wheel' }, () => 'b')).toBe(true);
  return design;
}

const events = [
  { tick: 0, partId: 'switch', on: true },
  { tick: 5, partId: 'switch', on: false },
  { tick: 8, partId: 'switch', on: true },
  { tick: 8, partId: 'switch', on: false },
  { tick: 10, partId: 'switch', on: true },
];

describe('Tick-boundary switch journal', () => {
  it('restores the live switch, timer and motor at every boundary', () => {
    const design = circuit();
    const live = bodies(design);
    for (let tick = 0; tick <= 20; tick++) {
      if (tick) step(live, design.links);
      for (const event of events.filter((item) => item.tick === tick)) {
        if (!applySwitchEvent(live, event)) throw Error('Invalid target');
      }
      const restored = replayRun(
        design,
        -1,
        tick,
        events.filter((item) => item.tick <= tick),
      );
      expect(restored).toEqual(live);
      expect(activeSignals(restored)).toEqual(activeSignals(live));
    }
    expect(live[2].spin).toBeCloseTo(-2.4);
    expect(design.parts[0].switchOn).toBeUndefined();
  });

  it('rejects future, descending, malformed and oversized event lists', () => {
    for (const invalid of [
      null,
      [{ tick: -1, partId: 'switch', on: true }],
      [{ tick: 11, partId: 'switch', on: true }],
      [events[1], events[0]],
      [{ ...events[0], on: 1 }],
      Array.from({ length: MAX_SWITCH_EVENTS + 1 }, () => events[0]),
    ]) {
      expect(decodeSwitchEvents(invalid, 10)).toBeUndefined();
    }
    expect(() => replayRun(circuit(), -1, 10, [{ ...events[0], partId: 'wheel' }])).toThrow(
      'Invalid run switch target',
    );
  });

  it('includes the bounded journal in checkpoint serialization and verifies target types', async () => {
    const record: RoomRecord = { schemaVersion: 1, design: circuit(), rev: 0, level: -1, won: false };
    const saved = await serializeRun(
      record,
      { runId: 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa', tick: 10, elapsedMs: 200 },
      events,
    );
    expect(saved?.switchEvents).toEqual(events);
    expect(decodeCheckpoint(saved)).toEqual(saved);
    expect(await matchesCheckpoint(saved!, record)).toBe(true);
    expect(await matchesCheckpoint({ ...saved!, switchEvents: [{ ...events[0], partId: 'wheel' }] }, record)).toBe(
      false,
    );
    expect(decodeCheckpoint({ ...saved, switchEvents: [{ ...events[0], tick: 11 }] })).toBeUndefined();
  });
});
