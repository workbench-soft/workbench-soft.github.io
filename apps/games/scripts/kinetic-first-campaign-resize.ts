import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Part } from '../src/shared/machine.ts';
import { boardTarget, touchDrag } from './kinetic-first-campaign-gesture.ts';
import { groupPoint } from './kinetic-group-support.ts';
import { historyState, type HistorySnapshot, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit } from './kinetic-history-support.ts';
import { resetMobileView } from './kinetic-mobile-ux-pointer.ts';
import { paint } from './kinetic-panel-smoke-support.ts';

async function boardSize(page: Page) {
  return page.locator('#board').evaluate((board) => ({ width: board.clientWidth, height: board.clientHeight }));
}

async function targets(page: Page, part: Part) {
  await resetMobileView(page);
  const from = await groupPoint(page, part);
  const to = { x: from.x + 32, y: from.y + 28 };
  await boardTarget(page, from);
  await boardTarget(page, to);
  return { from, to };
}

function unchanged(watch: HistoryWatch, before: HistorySnapshot, count: number) {
  assert.equal(watch.commands.length, count, 'An interrupted or unfinished gesture sends no edit');
  const actual = historyState(watch);
  assert.equal(actual.rev, before.rev);
  assert.deepEqual(actual.design, before.design);
  assert.deepEqual(actual.history, before.history);
}

export async function firstCampaignResizedMove(page: Page, watch: HistoryWatch, part: Part, before: HistorySnapshot) {
  const viewport = page.viewportSize();
  assert.ok(viewport);
  const count = watch.commands.length;
  const widthMove = await targets(page, part);
  await touchDrag(page, widthMove.from, widthMove.to, false, async () => {
    await paint(page);
    const size = await boardSize(page);
    unchanged(watch, before, count);
    await page.setViewportSize({ ...viewport, width: viewport.width + 48 });
    await paint(page);
    assert.notEqual((await boardSize(page)).width, size.width, 'The board width actually changes');
    await page.waitForFunction(() => {
      return document.getElementById('notice')?.textContent === 'Move cancelled because the workbench resized.';
    });
    unchanged(watch, before, count);
  });
  await paint(page);
  unchanged(watch, before, count);
  await page.setViewportSize(viewport);

  const heightMove = await targets(page, part);
  const moved = await historyCommit(
    page,
    [watch],
    () =>
      touchDrag(page, heightMove.from, heightMove.to, false, async () => {
        await paint(page);
        const size = await boardSize(page);
        unchanged(watch, before, count);
        await page.setViewportSize({ ...viewport, height: viewport.height + 96 });
        await paint(page);
        const resized = await boardSize(page);
        assert.equal(resized.width, size.width, 'Only the board height changes');
        assert.notEqual(resized.height, size.height);
        await boardTarget(page, heightMove.to);
        unchanged(watch, before, count);
      }),
    undefined,
    'edit',
  );
  await page.setViewportSize(viewport);
  await paint(page);
  console.log('KUX08 first campaign width cancellation and height-only touch settlement');
  return moved;
}
