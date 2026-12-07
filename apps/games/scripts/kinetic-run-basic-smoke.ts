import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyView } from './kinetic-history-observer.ts';
import { emptyFragmentWorkshop, fragmentPlace } from './kinetic-fragment-fixture-support.ts';
import { runState, runView, type RunWatch } from './kinetic-run-observer.ts';
import { runCommit } from './kinetic-run-commit.ts';
import { runOptions, runReady, runShot } from './kinetic-run-support.ts';

export async function runBasicSmoke(a: Page, b: Page, watches: RunWatch[]) {
  await emptyFragmentWorkshop(a, watches);
  await fragmentPlace(a, watches, 'ball', 480, 100);
  const design = runState(watches[0]).design,
    revision = runState(watches[0]).rev;
  const histories = watches.map(historyView);
  const first = await runCommit(a, watches, { t: 'step', expectedTick: 0 }, false, () =>
    a.locator('#step').press('Enter'),
  );
  assert.equal(first.command.runId, null, 'Edit Step prepares a new authoritative run');
  assert.equal(first.after.phase, 'paused');
  assert.equal(first.after.tick, 1);
  assert.equal(first.after.elapsedMs, 0, 'Step does not consume the active-wall budget');
  await a.waitForTimeout(250);
  assert.equal(runView(watches[0]).tick, 1, 'One Step never starts continuous simulation');
  const second = await runCommit(b, [watches[1], watches[0]], { t: 'step', expectedTick: 1 }, false, () =>
    b.locator('#step').tap(),
  );
  assert.equal(second.command.runId, first.ack.runId);
  assert.equal(second.after.tick, 2);
  assert.equal(second.after.elapsedMs, 0);
  await b.reload();
  await runReady(b, watches[1]);
  assert.equal(runView(watches[1]).tick, 2, 'Page reload preserves the acknowledged paused tick');
  assert.equal(runState(watches[1]).rev, revision);
  assert.deepEqual(runState(watches[1]).design, design);
  assert.deepEqual(watches.map(historyView), histories, 'Steps create no design revision or Undo entry');
  for (const [index, page] of [a, b].entries()) {
    await runOptions(page);
    assert.match((await page.locator('#run-clock').textContent()) ?? '', /0\.03 s simulated · Tick 2/);
    assert.match((await page.locator('#run-clock').textContent()) ?? '', /120 s active-time budget left/);
    await runShot(page, index ? 'step-mobile' : 'step-desktop');
  }
}
