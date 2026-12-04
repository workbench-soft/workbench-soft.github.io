import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { selectGroup } from './kinetic-group-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse } from './kinetic-history-support.ts';
import { openClipboardText } from './kinetic-fragment-fallback-smoke.ts';
import { fragmentInsert, fragmentText } from './kinetic-fragment-support.ts';

export async function fragmentLimitSmoke(page: Page, watch: HistoryWatch, chain: Blueprint) {
  await selectGroup(
    page,
    chain.parts.map((part) => part.id),
  );
  const doubled = await fragmentInsert(
    page,
    [watch],
    chain,
    () => page.locator('#duplicate').click(),
    'duplicate-parts',
  );
  assert.equal(doubled.after.design.parts.length, 200);
  assert.equal(doubled.after.design.links.length, 198);
  assert.equal(await page.locator('#duplicate').isDisabled(), true, 'The complete next 100-part copy cannot fit');
  const count = watch.commands.length;
  await openClipboardText(page);
  await page.locator('#clipboard-text').fill(fragmentText(chain));
  await page.locator('#paste-text').click();
  await page
    .locator('#clipboard-status')
    .filter({ hasText: /fit|limit|inventory|room/ })
    .waitFor({ state: 'attached' });
  assert.equal(watch.commands.length, count, 'Over-limit paste queues no partial fragment');
  assert.deepEqual(historyState(watch).design, doubled.after.design);
  await historyReverse(page, [watch], 'undo', chain);
}
