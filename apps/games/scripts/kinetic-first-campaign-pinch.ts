import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { dispatchTouch, withCameraTouch } from './kinetic-camera-support.ts';
import { boardTarget } from './kinetic-first-campaign-gesture.ts';
import { firstBoardPoint } from './kinetic-mobile-ux-drop-point.ts';
import { historyState, type HistorySnapshot, type HistoryWatch } from './kinetic-history-observer.ts';
import { paint } from './kinetic-panel-smoke-support.ts';

type Point = { x: number; y: number };

export async function firstCampaignSecondFinger(
  page: Page,
  watch: HistoryWatch,
  before: HistorySnapshot,
  from: Point,
  to: Point,
) {
  const candidates = [
    { x: from.x + 56, y: from.y - 24 },
    { x: from.x + 56, y: from.y + 24 },
    { x: from.x - 56, y: from.y - 24 },
    { x: from.x - 56, y: from.y + 24 },
  ];
  const second = await page.evaluate(firstBoardPoint, candidates);
  assert.ok(second, 'The second finger has a reachable first-mission board target');
  await boardTarget(page, from);
  await boardTarget(page, to);
  await boardTarget(page, second);
  const count = watch.commands.length;
  await withCameraTouch(page, async (session) => {
    await dispatchTouch(session, 'touchStart', [{ ...from, id: 1 }]);
    await dispatchTouch(session, 'touchMove', [{ ...to, id: 1 }]);
    await dispatchTouch(session, 'touchStart', [
      { ...to, id: 1 },
      { ...second, id: 2 },
    ]);
    await dispatchTouch(session, 'touchEnd');
  });
  await paint(page);
  const after = historyState(watch);
  assert.equal(watch.commands.length, count, 'A second finger cannot submit the pending edit');
  assert.equal(after.rev, before.rev, 'A second finger cannot change the campaign revision');
  assert.deepEqual(after.design, before.design, 'The interrupted movement cannot move the part');
  assert.deepEqual(after.history, before.history, 'The interrupted movement cannot create Undo');
  console.log('KUX08 first campaign second-finger cancellation preserves revision and Undo');
}
