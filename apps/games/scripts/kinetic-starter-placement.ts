import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyCommit, historySaved } from './kinetic-history-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { visiblePlacementPoint } from './kinetic-placement-preview-centre.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';

export async function starterSinglePlacement(page: Page, watch: HistoryWatch) {
  const repeat = page.locator('#repeat-placement');
  assert.equal(await repeat.isChecked(), false, 'A new blank workshop adds one part at a time');
  const shortcut = page.locator('#quick-starter-part');
  assert.equal(await shortcut.getAttribute('data-starter-kind'), 'ball');
  const initial = watch.commands.length;
  await shortcut.press('Enter');
  assert.equal(await page.locator('#board').evaluate((node) => node === document.activeElement), true);
  assert.equal(watch.commands.length, initial, 'Choosing the shortcut only arms placement');
  await page.keyboard.press('Escape');
  await page.locator('.part[data-kind="ball"]').press('Enter');
  assert.equal(await page.locator('#board').evaluate((node) => node === document.activeElement), true);
  await paint(page);
  const point = await visiblePlacementPoint(page);
  const placed = await historyCommit(page, [watch], () => page.locator('#quick-place').click(), undefined, 'put');
  await page.locator('#quick-place').waitFor({ state: 'detached' });
  const ball = placed.after.design.parts.find((part) => part.kind === 'ball');
  assert.ok(ball);
  assert.equal(await page.locator('#part-picker').inputValue(), ball.id);
  assert.equal(await page.locator('#select').getAttribute('aria-pressed'), 'true');
  const move = await historyCommit(
    page,
    [watch],
    async () => {
      await page.mouse.move(point.x, point.y);
      await page.mouse.down();
      await page.mouse.move(point.x, point.y - 48, { steps: 6 });
      await page.mouse.up();
    },
    undefined,
    'edit',
  );
  const moved = move.after.design.parts.find((part) => part.id === ball.id);
  assert.ok(moved && moved.y < ball.y - 10, 'Dragging the placed ball actually moves the same object');
  assert.equal(move.after.design.parts.length, 1, 'Dragging must not add a second ball');
  await shortcut.waitFor();
  assert.equal(await shortcut.getAttribute('data-starter-kind'), 'ramp');
  await shortcut.tap();
  assert.equal(await page.locator('#board').evaluate((node) => node === document.activeElement), true);
  await historyCommit(page, [watch], () => page.locator('#quick-place').click(), undefined, 'put');
  await page.locator('#quick-place').waitFor({ state: 'detached' });
  assert.equal(historyState(watch).design.parts.length, 2);
  await shortcut.waitFor({ state: 'detached' });
  await historySaved(page);
  return moved;
}

export async function starterRepeatPlacement(page: Page, watch: HistoryWatch) {
  await openPanel(page, 'library');
  const repeat = page.locator('#repeat-placement');
  if (!(await repeat.isVisible())) await page.locator('#library-options summary').click();
  await repeat.check();
  await page.locator('[data-kind="domino"]').click();
  for (let i = 0; i < 2; i++) {
    await historyCommit(page, [watch], () => page.locator('#quick-place').click(), undefined, 'put');
    await page.locator('#quick-place:not([disabled])').waitFor({ state: 'visible' });
  }
  assert.equal(historyState(watch).design.parts.filter((part) => part.kind === 'domino').length, 2);
  await repeat.uncheck();
  await page.locator('#board').press('Escape');
  await page.locator('#quick-place').waitFor({ state: 'detached' });
}
