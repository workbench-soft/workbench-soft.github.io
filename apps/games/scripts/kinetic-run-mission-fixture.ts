import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { AUTHORED, authoredId } from '../src/shared/machine-authored.ts';
import { CURATED_PHYSICAL_MISSIONS } from '../src/shared/machine-curated-physical.ts';
import { advanceRun, createRun } from '../src/shared/machine-run-lifecycle.ts';
import { MAX_RUN_TICKS } from '../src/shared/machine-checkpoint.ts';
import { fragmentPlace } from './kinetic-fragment-fixture-support.ts';
import { historyCommit } from './kinetic-history-support.ts';
import { runState, type RunWatch } from './kinetic-run-observer.ts';
import { runIdle } from './kinetic-run-support.ts';
import { until } from './kinetic-smoke-helpers.ts';

export async function runMissionFixture(page: Page, watches: RunWatch[]) {
  await runIdle(page);
  const mission = CURATED_PHYSICAL_MISSIONS[0];
  const level = authoredId(AUTHORED.findIndex((entry) => entry.level === mission.level));
  page.once('dialog', (dialog) => void dialog.accept());
  await page.locator('#level').selectOption(String(level));
  await until(
    () => watches.every((watch) => runState(watch).level === level),
    'Every peer enters the real curated mission',
  );
  for (const part of mission.solution) {
    await fragmentPlace(page, watches, part.kind, part.x, part.y);
    await page.locator('#precise-angle').fill(String((part.a * 180) / Math.PI));
    await historyCommit(page, watches, () => page.locator('#apply-pose').click(), undefined, 'edit');
  }
  const design = runState(watches[0]).design,
    live = createRun(design);
  for (let tick = 1; tick <= MAX_RUN_TICKS; tick++)
    if (advanceRun(live, design, level)) return { level, design, winningTick: tick };
  assert.fail('The exact native-UI mission fixture must have a physically verified winning tick');
}
