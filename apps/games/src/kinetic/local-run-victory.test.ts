import { expect, it } from 'vitest';
import { AUTHORED, authoredId } from '../shared/machine-authored.ts';
import { CURATED_PHYSICAL_MISSIONS } from '../shared/machine-curated-physical.ts';
import { levelBlueprint } from '../shared/machine-levels.ts';
import { applyEdit } from '../shared/machine-commands.ts';
import { newDraft } from './local-draft-record.ts';
import { LocalRun } from './local-run.ts';
import { captureLocalRun, restoreLocalRun } from './local-run-recovery.ts';

it('restores a physically earned local victory and rejects a forged victory checkpoint', async () => {
  const mission = CURATED_PHYSICAL_MISSIONS[0];
  const level = authoredId(AUTHORED.findIndex((entry) => entry.level === mission.level));
  const design = levelBlueprint(level);
  for (const part of mission.solution) expect(applyEdit(design, level, { t: 'put', part })).toBe(true);
  const draft = newDraft({ schemaVersion: 1, catalogVersion: 1, name: 'Local win', savedAt: 1, level, design });
  const run = new LocalRun(draft);
  run.play();
  const early = await captureLocalRun(run, 1);
  for (let frame = 0; frame < 1800 && run.phase === 'running'; frame++) run.advance(1000 / 15);
  expect(run.phase).toBe('victory');
  const saved = await captureLocalRun(run, 2);
  const restored = new LocalRun(draft);
  expect(await restoreLocalRun(restored, saved)).toBe(true);
  expect(restored.phase).toBe('victory');
  expect(restored.live).toEqual(run.live);
  expect(
    await restoreLocalRun(new LocalRun(draft), { ...early, won: true, checkpoint: { ...early.checkpoint!, tick: 1 } }),
  ).toBe(false);
});
