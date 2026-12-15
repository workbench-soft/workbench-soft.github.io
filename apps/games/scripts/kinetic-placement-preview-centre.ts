import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { closePanels, paint } from './kinetic-panel-smoke-support.ts';
import { placedAction, previewKind, placementShot, removePlacementProbe } from './kinetic-placement-preview-support.ts';

export async function visiblePlacementPoint(page: Page) {
  const point = await page.evaluate(() => {
    const board = document.getElementById('board')!.getBoundingClientRect();
    const topBar = document.querySelector('.canvas-top')!.getBoundingClientRect();
    const transport = document.querySelector('.transport')!.getBoundingClientRect();
    const top = Math.max(board.top, topBar.bottom);
    const bottom = Math.min(board.bottom, transport.top - 52);
    // These free-workshop fixtures have full-width clear bands around mobile sheets.
    const panels = [...document.querySelectorAll('.editor-panel')]
      .filter((node) => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden')
      .map((node) => node.getBoundingClientRect())
      .filter((r) => r.left < board.right && r.right > board.left && r.top < bottom && r.bottom > top);
    const edges = [top, bottom, ...panels.flatMap((r) => [Math.max(top, r.top), Math.min(bottom, r.bottom)])].toSorted(
      (a, b) => a - b,
    );
    const bands = edges.slice(1).map((end, i) => ({ start: edges[i], end }));
    const clear = bands.filter((band) => !panels.some((r) => r.top < band.end && r.bottom > band.start));
    const largest = clear.toSorted((a, b) => b.end - b.start - (a.end - a.start))[0];
    if (!largest) return null;
    const x = (board.left + board.right) / 2;
    const y = (largest.start + largest.end) / 2;
    return { x, y, hit: document.elementFromPoint(x, y)?.id === 'board' };
  });
  assert.ok(point?.hit, 'The independently measured visible centre receives native canvas input');
  return point;
}

export async function placementCentreSmoke(page: Page, watches: HistoryWatch[]) {
  for (const orbit of [false, true]) {
    if (orbit) await page.locator('#orbit').click();
    await page.locator('#view-options').selectOption('reset-view');
    await previewKind(page, 'ramp', '90');
    await page.locator('#grid-snap').selectOption('0');
    await page.locator('#mechanical-snap').uncheck();
    await paint(page);
    const point = await visiblePlacementPoint(page);
    const first = await placedAction(page, watches, () => page.locator('#board').press('Enter'), 'ramp', 90);
    await previewKind(page, 'ramp', '90');
    const next = await visiblePlacementPoint(page);
    assert.deepEqual(next, point, 'Rearming the same part preserves the clear scene centre');
    const before = historyState(watches[0]);
    const commands = watches[0].commands.length;
    await page.mouse.click(next.x, next.y);
    await paint(page);
    assert.match((await page.locator('#placement-status').textContent()) ?? '', /Overlaps/);
    assert.equal(watches[0].commands.length, commands, 'Occupied pointer placement sends no edit');
    assert.deepEqual(historyState(watches[0]).design, before.design);
    await removePlacementProbe(page, watches, first.id);
    await previewKind(page, 'ramp', '90');
    const free = await visiblePlacementPoint(page);
    assert.deepEqual(free, point);
    const second = await placedAction(page, watches, () => page.mouse.click(free.x, free.y), 'ramp', 90);
    assert.ok(
      Math.hypot(first.x - second.x, first.y - second.y) < 0.01,
      'Keyboard and visible-centre pointer poses agree',
    );
    await previewKind(page, 'ramp', '90');
    await page.locator('#placement-angle').scrollIntoViewIfNeeded();
    await placementShot(page, orbit ? '3d-angle' : '2d-angle');
    await removePlacementProbe(page, watches, second.id);
  }
  await page.locator('#orbit').click();
  await page.locator('#view-options').selectOption('reset-view');
  await closePanels(page);
}
