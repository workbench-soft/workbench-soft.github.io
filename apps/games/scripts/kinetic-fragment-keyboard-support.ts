import assert from 'node:assert/strict';
import type { Page } from 'playwright';

// Every focus change in the keyboard construction uses native Tab, never focus(), click(), or DOM writes.
export async function fragmentTab(page: Page, selector: string, backwards = false) {
  const target = page.locator(selector);
  for (let step = 0; step < 300; step++) {
    if (await target.evaluate((node) => node === document.activeElement)) {
      assert.equal(await target.evaluate((node) => node.matches(':focus-visible')), true);
      return;
    }
    await page.keyboard.press(backwards ? 'Shift+Tab' : 'Tab');
  }
  assert.fail('Native keyboard navigation did not reach ' + selector);
}

export async function fragmentKeyboardLink(page: Page, previous: string) {
  await fragmentTab(page, '#connect-selected');
  await page.keyboard.press('Enter');
  await fragmentTab(page, '#part-picker', true);
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowUp');
  assert.equal(await page.locator('#part-picker').inputValue(), previous);
  await fragmentTab(page, '#connect-selected');
  await page.keyboard.press('Enter');
}

export async function fragmentKeyboardLast(page: Page, id: string) {
  await fragmentTab(page, '#part-picker', true);
  await page.keyboard.press('End');
  assert.equal(await page.locator('#part-picker').inputValue(), id);
  await fragmentTab(page, '#board', true);
}
