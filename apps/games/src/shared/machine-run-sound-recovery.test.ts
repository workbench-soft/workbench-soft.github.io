import { expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { CURATED_PHYSICAL_MISSIONS } from './machine-curated-physical.ts';
import { levelBlueprint } from './machine-levels.ts';
import { applyEdit } from './machine-commands.ts';
import { createRun, advanceRun } from './machine-run-lifecycle.ts';
import { RunTimebase } from './machine-run-timebase.ts';
import { serializeControlledRun } from './machine-run-checkpoint.ts';
import { restoreSavedRun } from './machine-run-restore.ts';
import { drainImpact } from './machine-impacts.ts';
import { drainSoundImpacts } from './machine-sound-impacts.ts';

it('verifies a real winning collision without replaying its scalar or material sound after recovery', async () => {
  const mission = CURATED_PHYSICAL_MISSIONS[1];
  const level = authoredId(AUTHORED.findIndex((entry) => entry.level === mission.level));
  const design = levelBlueprint(level);
  for (const part of mission.solution) expect(applyEdit(design, level, { t: 'put', part })).toBe(true);
  const live = createRun(design),
    clock = new RunTimebase();
  let won = false,
    lastImpact = 0,
    lastSound: ReturnType<typeof drainSoundImpacts> = [];
  while (!won && clock.tick < 7200) {
    clock.manualStep();
    won = advanceRun(live, design, level);
    lastImpact = drainImpact(live);
    lastSound = drainSoundImpacts(live);
  }
  expect(won).toBe(true);
  expect(lastImpact).toBeGreaterThan(0);
  expect(lastSound).toContainEqual(expect.objectContaining({ id: 'challenge-ball', material: 'metal' }));
  const record = { schemaVersion: 1 as const, design, level, rev: 5, won };
  const saved = await serializeControlledRun(record, clock, 7);
  expect(saved?.phase).toBe('victory');
  const restored = await restoreSavedRun(saved!, record);
  expect(restored).toEqual(live);
  expect(drainImpact(restored)).toBe(0);
  expect(drainSoundImpacts(restored)).toEqual([]);
});
