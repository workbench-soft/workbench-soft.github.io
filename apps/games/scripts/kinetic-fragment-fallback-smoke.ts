import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { selectGroup } from './kinetic-group-support.ts';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse } from './kinetic-history-support.ts';
import { setClipboardFault } from './kinetic-fragment-clipboard-faults.ts';
import { fragmentInsert, fragmentShot, fragmentText } from './kinetic-fragment-support.ts';

export async function openClipboardText(page: Page) {
  await openPanel(page, 'inspector');
  const details = page.locator('#clipboard-fallback');
  if ((await details.getAttribute('open')) === null) await details.locator('summary').click();
  await page.locator('#clipboard-text').waitFor({ state: 'visible' });
}

export async function fragmentFallbackSmoke(page: Page, watches: HistoryWatch[], source: Blueprint) {
  console.log('Fragments clipboard: denied access has an accessible, validated text fallback');
  await selectGroup(
    page,
    source.parts.map((part) => part.id),
  );
  await setClipboardFault(page, 'deny');
  await page.locator('#copy-selection').click();
  await page
    .locator('#clipboard-status')
    .filter({ hasText: 'Clipboard access is unavailable' })
    .waitFor({ state: 'attached' });
  assert.deepEqual(JSON.parse(await page.locator('#clipboard-text').inputValue()), JSON.parse(fragmentText(source)));
  await page.locator('#paste-selection').click();
  await page
    .locator('#clipboard-status')
    .filter({ hasText: 'Clipboard access is unavailable' })
    .waitFor({ state: 'attached' });
  await openClipboardText(page);
  const text = page.locator('#clipboard-text');
  assert.ok(
    (await text.getAttribute('aria-label')) ||
      (await text.evaluate((node: HTMLTextAreaElement) => !!node.labels?.length)),
  );
  await text.fill(fragmentText(source));
  const pasted = await fragmentInsert(page, watches, source, () => page.locator('#paste-text').click());
  await historyReverse(page, watches, 'undo', pasted.before.design);
  const baseline = watches.map((watch) => watch.commands.length);
  for (const invalid of [
    'not JSON',
    '{"format":"other"}',
    fragmentText(source).replace('"schemaVersion":1', '"schemaVersion":99'),
    '水'.repeat(50000),
  ]) {
    await openClipboardText(page);
    await text.fill(invalid);
    await page.locator('#paste-text').click();
    await page
      .locator('#clipboard-status')
      .filter({ hasText: /supported Kinetic selection|too large|128/ })
      .waitFor({ state: 'attached' });
    await paint(page);
    assert.deepEqual(
      watches.map((watch) => watch.commands.length),
      baseline,
      'Invalid text never queues an edit',
    );
  }
  await text.fill(fragmentText(source));
  await fragmentShot(page, 'clipboard-fallback');
  await setClipboardFault(page, '');
}
