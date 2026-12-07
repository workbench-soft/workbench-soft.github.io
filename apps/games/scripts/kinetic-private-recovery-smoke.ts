import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected, until } from './kinetic-smoke-helpers.ts';
import { runState, type RunWatch } from './kinetic-run-observer.ts';

export async function lastPlayerRecovery(owner: Page, viewer: Page, ownerWatch: RunWatch, viewerWatch: RunWatch) {
  const url = owner.url();
  const actor = ownerWatch.actors.at(-1);
  assert.ok(actor, 'Authenticated owner');
  await owner.locator('#play').click();
  await until(
    () => viewerWatch.current?.view.phase === 'running' && viewerWatch.frames.length > 0,
    'Viewer observes a running simulation',
  );
  const runId = viewerWatch.current?.view.runId;
  assert.ok(runId);
  await owner.goto('about:blank');
  await until(
    () => viewerWatch.current?.view.phase === 'paused' && viewerWatch.current.view.runId === runId,
    'Last editor departure pauses even with an admitted viewer',
  );
  const paused = runState(viewerWatch);
  assert.equal(paused.runControl.phase, 'paused');
  assert.equal(paused.runControl.runId, runId);
  assert.equal(await viewer.locator('#play').isDisabled(), true);

  await owner.goto(url);
  await connected(owner);
  await until(
    () => ownerWatch.current?.view.phase === 'paused' && ownerWatch.current.view.runId === runId,
    'Same authenticated owner reopens the paused run',
  );
  assert.equal(ownerWatch.actors.at(-1), actor);
  const reopened = runState(ownerWatch);
  assert.deepEqual(reopened.runControl, paused.runControl, 'Rejoin does not advance ticks or consume the time budget');
  assert.equal(reopened.rev, paused.rev);
  assert.deepEqual(reopened.design, paused.design);
  assert.equal(await owner.locator('#play').isDisabled(), false);
  console.info('Kinetic private recovery: last editor pause, viewer isolation and same-identity rejoin passed.');
}
