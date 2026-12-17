import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyCommit, historySaved } from './kinetic-history-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { groupPoint, resetGroupView } from './kinetic-group-support.ts';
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
  await paint(page);
  const placed = await historyCommit(page, [watch], () => page.keyboard.press('Enter'), undefined, 'put');
  await page.locator('#quick-place').waitFor({ state: 'detached' });
  const ball = placed.after.design.parts.find((part) => part.kind === 'ball');
  assert.ok(ball);
  assert.equal(await page.locator('#part-picker').inputValue(), ball.id);
  assert.equal(await page.locator('#select').getAttribute('aria-pressed'), 'true');
  await shortcut.waitFor();
  assert.equal(await shortcut.getAttribute('data-starter-kind'), 'ramp');
  await shortcut.tap();
  assert.equal(await page.locator('#board').evaluate((node) => node === document.activeElement), true);
  const place = page.locator('#quick-place[data-suggested="true"]');
  await place.waitFor();
  const result = await historyCommit(page, [watch], () => place.click(), undefined, 'put');
  await place.waitFor({ state: 'detached' });
  const ramp = result.after.design.parts.find((part) => part.kind === 'ramp');
  assert.ok(ramp && ramp.y > ball.y + 59 && ramp.x > ball.x);
  assert.equal(result.after.design.parts.length, 2);
  assert.equal(result.after.design.parts.find((part) => part.id === ball.id)?.y, ball.y);
  await shortcut.waitFor({ state: 'detached' });
  await historySaved(page);
  return ball;
}

export async function starterDragPlaced(page: Page, watch: HistoryWatch) {
  await resetGroupView(page);
  const design = historyState(watch).design;
  const ramp = design.parts.find((part) => part.kind === 'ramp');
  assert.ok(ramp);
  const point = await groupPoint(page, ramp);
  const move = await historyCommit(
    page,
    [watch],
    async () => {
      await page.mouse.move(point.x, point.y);
      await page.mouse.down();
      // Move away from the starter ball; moving into it must now be rejected.
      await page.mouse.move(point.x, point.y + 48, { steps: 6 });
      await page.mouse.up();
    },
    undefined,
    'edit',
  );
  const moved = move.after.design.parts.find((part) => part.id === ramp.id);
  assert.ok(moved && moved.y > ramp.y + 10, 'Dragging the placed ramp moves the same object');
  assert.equal(move.after.design.parts.length, 2, 'Dragging must not place a second ramp');
  const turn = await historyCommit(page, [watch], () => page.locator('#board').press('r'));
  const rotated = turn.after.design.parts.find((part) => part.id === ramp.id);
  assert.ok(rotated && rotated.a !== moved.a, 'The turn shortcut rotates the placed ramp');
  assert.equal(turn.after.design.parts.length, 2);
}

export async function starterRepeatPlacement(page: Page, watch: HistoryWatch) {
  await openPanel(page, 'library');
  const repeat = page.locator('#repeat-placement');
  if (!(await repeat.isVisible())) await page.locator('#library-options summary').click();
  await repeat.check();
  await page.locator('[data-kind="domino"]').press('Enter');
  assert.equal(await page.locator('#board').evaluate((node) => node === document.activeElement), true);
  for (let i = 0; i < 2; i++) {
    await historyCommit(page, [watch], () => page.locator('#quick-place').click(), undefined, 'put');
    await page.locator('#quick-place:not([disabled])').waitFor({ state: 'visible' });
  }
  assert.equal(historyState(watch).design.parts.filter((part) => part.kind === 'domino').length, 2);
  await repeat.uncheck();
  await page.locator('#board').press('Escape');
  await page.locator('#quick-place').waitFor({ state: 'detached' });
}
