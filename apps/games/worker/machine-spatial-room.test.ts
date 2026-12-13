import { beforeAll, describe, expect, it } from 'vitest';
import { serializeRun, advanceRun, createRun } from '../src/shared/machine-run-lifecycle.ts';
import { restoreSavedRun } from '../src/shared/machine-run-restore.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import { crowd } from '../src/shared/spatial/spatial-crowd.ts';
import { loadRapier } from '../src/shared/spatial/rapier-load.ts';
import { chooseCompatRapier } from '../src/shared/spatial/rapier-compat.ts';
import { positionHash } from '../src/shared/spatial/spatial-snapshot.ts';
import { applySwitchEvent, type RunSwitchEvent } from '../src/shared/machine-run-switch-events.ts';
import { hasSignal, signalPath } from '../src/shared/machine-signal-graph.ts';
import { frameBytes } from './machine-frame-measure.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

describe('spatial rooms on the Durable Object (S3D06)', () => {
  it('restores a spatial run after a restart to the same world', async () => {
    const record: RoomRecord = { schemaVersion: 1, design: crowd(20, 'spatial'), rev: 3, level: -1, won: false };
    const live = createRun(record.design);
    for (let i = 0; i < 300; i++) advanceRun(live, record.design, -1);
    const position = { runId: crypto.randomUUID(), tick: 300, elapsedMs: 5000 };
    const saved = await serializeRun(record, position);
    const restored = await restoreSavedRun(saved!, record);
    expect(positionHash(restored)).toBe(positionHash(live));
  });

  it('restores a wired spatial room and its live switch journal', async () => {
    const record: RoomRecord = {
      schemaVersion: 1,
      rev: 3,
      level: -1,
      won: false,
      design: {
        space: 'spatial',
        parts: [
          { id: 'switch', kind: 'manualSwitch', x: 100, y: 100, a: 0, switchOn: false },
          { id: 'fan', kind: 'switchedFan', x: 340, y: 300, z: 100, a: 0 },
          { id: 'ball', kind: 'ball', x: 400, y: 300, z: 100, a: 0 },
        ],
        links: [{ id: 'wire', from: 'switch', to: 'fan', length: 0, type: 'wire' }],
      },
    };
    const events: RunSwitchEvent[] = [{ tick: 5, partId: 'switch', on: true }];
    const live = createRun(record.design);
    const applied: boolean[] = [];
    for (let tick = 0; tick < 30; tick++) {
      if (tick === 5) applied.push(applySwitchEvent(live, events[0]));
      advanceRun(live, record.design, -1);
    }
    expect(applied).toEqual([true]);
    const position = { runId: crypto.randomUUID(), tick: 30, elapsedMs: 500 };
    const saved = await serializeRun(record, position, events);
    const restored = await restoreSavedRun(saved!, record);
    expect(positionHash(restored)).toBe(positionHash(live));
    expect(restored[0].switchOn).toBe(true);
    expect(hasSignal(restored, 'fan')).toBe(true);
    expect(signalPath(restored, restored[1]).map((p) => p.id)).toEqual(['switch']);
  });

  it('keeps 12 clients of a 60-part spatial room inside the frame budget', () => {
    const planar = frameBytes(crowd(60), 2);
    const spatial = frameBytes(crowd(60, 'spatial'), 2);
    expect(spatial.mean).toBeGreaterThan(planar.mean);
    expect(spatial.first * 15).toBeLessThan(60 * 1024);
  });
});
