import { beforeAll, describe, expect, it } from 'vitest';
import { fireMarks } from '../src/shared/machine-fire-state.ts';
import { advanceRun, createRun, serializeRun } from '../src/shared/machine-run-lifecycle.ts';
import { restoreSavedRun } from '../src/shared/machine-run-restore.ts';
import type { RoomRecord } from '../src/shared/machine-room-record.ts';
import { chooseCompatRapier } from '../src/shared/spatial/rapier-compat.ts';
import { loadRapier } from '../src/shared/spatial/rapier-load.ts';
import { animalsFixture } from '../src/shared/spatial/spatial-animals-fixture.ts';
import { fireFixture } from '../src/shared/spatial/spatial-fire-fixture.ts';
import { householdFixture } from '../src/shared/spatial/spatial-household-fixture.ts';
import { launchersFixture } from '../src/shared/spatial/spatial-launchers-fixture.ts';
import { positionHash } from '../src/shared/spatial/spatial-snapshot.ts';
import { surpriseFixture } from '../src/shared/spatial/spatial-surprise-fixture.ts';
import { FrameSender } from './machine-frame-sender.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const scenes = { fireFixture, launchersFixture, surpriseFixture, animalsFixture, householdFixture };
type Frame = { live: unknown[][]; marks?: [string, string][] };

const frameOf = (design: (typeof scenes)[keyof typeof scenes], ticks: number) => {
  const live = createRun(design);
  for (let i = 0; i < ticks; i++) advanceRun(live, design, -1);
  const sent: Frame[] = [];
  const outcome = { won: false, progress: [], signals: [] };
  new FrameSender().send(live, outcome, (value) => sent.push(value as Frame), 0);
  return sent[0]!;
};
const pose = (frame: Frame, id: string) => frame.live.find(([part]) => part === id);

describe('W18 parts in a spatial room', () => {
  it.each(Object.entries(scenes))('restores %s after a restart to the same world', async (_name, design) => {
    const record: RoomRecord = { schemaVersion: 1, design, rev: 1, level: -1, won: false };
    const live = createRun(design);
    for (let i = 0; i < 260; i++) advanceRun(live, design, -1);
    const saved = await serializeRun(record, { runId: crypto.randomUUID(), tick: 260, elapsedMs: 4400 });
    const restored = await restoreSavedRun(saved!, record);
    expect(positionHash(restored)).toBe(positionHash(live));
    expect(fireMarks(restored)).toEqual(fireMarks(live));
  });

  it('sends flames, broken parts, shots and slices with their depth', () => {
    const fire = frameOf(fireFixture, 300).marks!;
    expect(fire).toContainEqual(['candle', 'burning']);
    expect(fire).toContainEqual(['charge', 'broken']);
    expect(pose(frameOf(launchersFixture, 60), 'cannon-shot')).toHaveLength(9);
    expect(pose(frameOf(householdFixture, 130), 'toaster-toast')).toHaveLength(9);
  });
});
