import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Part } from '../src/shared/machine.ts';
import {
  firstCampaignMovePoints,
  pinchCampaignView,
  savedCamera,
  touchDrag,
} from './kinetic-first-campaign-gesture.ts';
import {
  emptyHistoryWatch,
  historyState,
  type HistoryWatch,
  type HistorySnapshot,
} from './kinetic-history-observer.ts';
import { historyCommit, historyReady } from './kinetic-history-support.ts';
import { campaignMoveRoute } from './kinetic-first-campaign-move-route.ts';
import { runIdle } from './kinetic-run-support.ts';
import { until, waitForPhase } from './kinetic-smoke-helpers.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { firstCampaignConflict } from './kinetic-first-campaign-conflict.ts';

export async function firstCampaignNetwork(page: Page, part: Part, expected: HistorySnapshot) {
  const watch = emptyHistoryWatch();
  const faults = await campaignMoveRoute(page, watch);
  await page.reload();
  await historyReady(page, watch);
  const before = historyState(watch);
  assert.equal(before.level, expected.level);
  assert.deepEqual(before.design, expected.design);
  assert.deepEqual(before.history, expected.history);
  const count = watch.commands.length;
  const actor = watch.actors.at(-1);
  const actors = watch.actors.length;
  const states = watch.states.length;
  const offset = { x: -32, y: -28 };
  const { from, to } = await firstCampaignMovePoints(page, part, offset);
  await touchDrag(page, from, to, false, async () => {
    await paint(page);
    assert.equal(watch.commands.length, count, 'A drag preview sends no durable edit');
    faults.offline = true;
    assert.ok(faults.disconnect);
    await faults.disconnect();
    await page.waitForFunction(() => document.getElementById('status')?.textContent !== 'Connected');
    await page
      .locator('#notice')
      .filter({ hasText: 'Move cancelled after losing the connection.' })
      .waitFor({ state: 'attached' });
  });
  await paint(page);
  assert.equal(watch.commands.length, count, 'An offline release never enqueues the cancelled move');
  faults.offline = false;
  await until(() => watch.actors.length > actors && watch.states.length > states, 'The actual room reconnects');
  await historyReady(page, watch);
  assert.equal(watch.actors.at(-1), actor, 'The same participant reconnects');
  assert.equal(historyState(watch).level, before.level);
  assert.deepEqual(historyState(watch).design, before.design);
  assert.deepEqual(historyState(watch).history, before.history);
  assert.equal(watch.commands.length, count, 'Reconnect cannot replay an uncommitted preview');

  const retry = await firstCampaignMovePoints(page, part, offset);
  const moved = await historyCommit(page, [watch], () => touchDrag(page, retry.from, retry.to), undefined, 'edit');
  const saved = moved.after.design.parts.find((item) => item.id === part.id);
  assert.ok(saved && Math.hypot(saved.x - part.x, saved.y - part.y) > 10);
  assert.equal(moved.after.level, before.level);
  console.log('KUX08 first campaign disconnect during touch, reconnect and fresh move');
  await firstCampaignConflict(page, watch, faults, saved);
}

export async function sharedCampaignCamera(page: Page, watch: HistoryWatch) {
  const edits = watch.commands.length;
  const before = historyState(watch);
  const action = async (button: string, phase: 'RUNNING' | 'PAUSED' | 'EDIT') => {
    await runIdle(page);
    await page.locator('#' + button).tap();
    await waitForPhase(page, phase);
  };
  await pinchCampaignView(page);
  await action('play', 'RUNNING');
  await action('pause', 'PAUSED');
  const runId = historyState(watch).runId;
  assert.ok(runId);
  const camera = await savedCamera(page, runId);
  await page.reload();
  await waitForPhase(page, 'PAUSED');
  assert.equal(historyState(watch).runId, runId);
  await action('play', 'RUNNING');
  await action('reset', 'EDIT');
  assert.deepEqual(await savedCamera(page), camera, 'Rejoining a paused room keeps the camera through Edit');
  assert.deepEqual(historyState(watch).design, before.design);
  assert.equal(historyState(watch).rev, before.rev + 1, 'Only Reset advances the room revision');
  assert.equal(watch.commands.length, edits, 'Camera gestures send no edit commands');
  console.log('KUX08 shared campaign camera survives paused reload, resume and Edit');
}
