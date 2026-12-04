import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit } from './kinetic-history-support.ts';
import { portFocus, type PortInput } from './kinetic-port-support.ts';

export const portTimings: { operation: string; milliseconds: number }[] = [];

export async function portCommit(page: Page, watches: HistoryWatch[], input: PortInput = 'keyboard') {
  assert.equal((await page.locator('#connect-selected').textContent())?.trim(), 'Connect to first part');
  assert.equal(await page.locator('#connect-selected').isDisabled(), false, 'Both compatible endpoints are staged');
  let start = 0;
  const result = await historyCommit(
    page,
    watches,
    async () => {
      if (input === 'keyboard') await portFocus(page, '#connect-selected');
      else await page.locator('#connect-selected').scrollIntoViewIfNeeded();
      start = performance.now();
      if (input === 'keyboard') await page.keyboard.press('Enter');
      else await page.locator('#connect-selected').tap();
    },
    undefined,
    'link',
  );
  portTimings.push({ operation: 'native-' + input + '-activation-to-saved', milliseconds: performance.now() - start });
  assert.equal(
    await page.locator('#connect-selected').evaluate((node) => node === document.activeElement),
    true,
    'Saving a connection preserves the activated native button',
  );
  const link = result.after.design.links.find((item) => !result.before.design.links.some((old) => old.id === item.id));
  assert.ok(link);
  assert.equal(result.after.design.links.length, result.before.design.links.length + 1);
  assert.deepEqual(result.after.design.parts, result.before.design.parts);
  return { ...result, link };
}
