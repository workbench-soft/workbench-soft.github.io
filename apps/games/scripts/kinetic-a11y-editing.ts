import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historyReverse } from './kinetic-history-support.ts';
import { fragmentInsert } from './kinetic-fragment-support.ts';
import { nativeTabTo } from './kinetic-a11y-focus.ts';

export async function nativeAccessibleEditing(page: Page, watch: HistoryWatch, ball: string) {
  await nativeTabTo(page, '#part-picker');
  await page.keyboard.press('End');
  await page.waitForFunction((id) => (document.getElementById('part-picker') as HTMLSelectElement).value === id, ball);
  assert.equal(await page.locator('#part-picker').inputValue(), ball);
  await nativeTabTo(page, '#precise-x');
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('561.5');
  await nativeTabTo(page, '#apply-pose');
  const moved = await historyCommit(page, [watch], () => page.keyboard.press('Enter'), undefined, 'edit');
  assert.equal(moved.after.design.parts.find((part) => part.id === ball)?.x, 561.5);
  await nativeTabTo(page, '#inspector-history-undo');
  await historyReverse(page, [watch], 'undo', moved.before.design, () => page.keyboard.press('Enter'));
  assert.equal(await page.locator('#inspector-history-undo').evaluate((node) => node === document.activeElement), true);
  const source = historyState(watch).design.parts.find((part) => part.id === ball)!;
  await nativeTabTo(page, '#duplicate');
  const copy = await fragmentInsert(
    page,
    [watch],
    { parts: [source], links: [] },
    () => page.keyboard.press('Enter'),
    'insert-fragment',
  );
  await nativeTabTo(page, '#inspector-history-undo');
  await historyReverse(page, [watch], 'undo', copy.before.design, () => page.keyboard.press('Enter'));
}

export async function nativeSelectLatch(page: Page, latch: string) {
  await nativeTabTo(page, '#part-picker', true);
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.waitForFunction((id) => (document.getElementById('part-picker') as HTMLSelectElement).value === id, latch);
  assert.equal(await page.locator('#part-picker').inputValue(), latch);
  const details = page.locator('#group-selection');
  if ((await details.getAttribute('open')) === null) {
    await nativeTabTo(page, '#group-selection summary');
    await page.keyboard.press('Enter');
  }
  assert.equal(await page.locator('#group-selection input:checked').count(), 1);
  await nativeTabTo(page, '#connection-picker');
  await page.keyboard.press('End');
  await page.waitForFunction(() => !!(document.getElementById('connection-picker') as HTMLSelectElement).value);
  assert.ok(await page.locator('#connection-picker').inputValue());
}
