import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { selectGroup } from './kinetic-group-support.ts';
import { selectPart } from './kinetic-panel-smoke-support.ts';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { clipboardHeld, releaseClipboard, setClipboardFault } from './kinetic-fragment-clipboard-faults.ts';
import { fragmentText } from './kinetic-fragment-support.ts';

export async function fragmentCopyRace(page: Page, watch: HistoryWatch, source: Blueprint, other: string) {
  await page.bringToFront();
  await selectGroup(
    page,
    source.parts.map((part) => part.id),
  );
  await setClipboardFault(page, 'write');
  await page.locator('#copy-selection').click();
  await clipboardHeld(page);
  await selectPart(page, other);
  const count = watch.commands.length;
  await releaseClipboard(page);
  await page
    .locator('#clipboard-status')
    .filter({ hasText: 'Copied the earlier selection' })
    .waitFor({ state: 'attached' });
  assert.equal(watch.commands.length, count);
  assert.deepEqual(
    JSON.parse(await page.evaluate(() => navigator.clipboard.readText())),
    JSON.parse(fragmentText(source)),
  );
  assert.equal(await page.locator('#part-picker').inputValue(), other, 'Late Copy never steals the current selection');
}
