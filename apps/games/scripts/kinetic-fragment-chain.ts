import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit } from './kinetic-history-support.ts';
import { fragmentInsert, fragmentTimings } from './kinetic-fragment-support.ts';
import { fragmentKeyboardLast, fragmentKeyboardLink, fragmentTab } from './kinetic-fragment-keyboard-support.ts';

export { normalizedChain } from './kinetic-fragment-normalize.ts';

export async function buildFragmentChain(page: Page, watches: HistoryWatch[], count: number, keyboard: boolean) {
  assert.equal(historyState(watches[0]).design.parts.length, 0);
  const started = performance.now();
  if (keyboard) {
    const disclosure = page.locator('#group-selection');
    if ((await disclosure.getAttribute('open')) !== null) {
      await fragmentTab(page, '#group-selection summary', true);
      await page.keyboard.press('Enter');
    }
    await fragmentTab(page, '#toggle-library');
    if ((await page.locator('#toggle-library').getAttribute('aria-expanded')) === 'true')
      await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await fragmentTab(page, '#parts-search');
    await page.keyboard.type('Ball');
    await fragmentTab(page, '[data-kind="ball"]');
    await page.keyboard.press('Enter');
    await fragmentTab(page, '#board');
  } else {
    if ((await page.locator('#toggle-library').getAttribute('aria-expanded')) !== 'true')
      await page.locator('#toggle-library').tap();
    await page.locator('[data-kind="ball"]').tap();
    if ((await page.locator('#toggle-inspector').getAttribute('aria-expanded')) !== 'true')
      await page.locator('#toggle-inspector').tap();
  }
  await historyCommit(
    page,
    watches,
    () => (keyboard ? page.keyboard.press('Enter') : page.locator('#place-center').tap()),
    undefined,
    'put',
  );
  for (let index = 1; index < count; index++) {
    const previous = historyState(watches[0]).design.parts.at(-1)!;
    if (keyboard) await fragmentKeyboardLast(page, previous.id);
    else await page.locator('#part-picker').selectOption(previous.id);
    const inserted = await fragmentInsert(page, watches, { parts: [previous], links: [] }, () =>
      keyboard ? page.keyboard.press('ControlOrMeta+d') : page.locator('#duplicate').tap(),
    );
    const copy = inserted.fragment.parts[0];
    // A brass ball is 44 px across; allow only the one-pixel contact tolerance.
    for (const existing of inserted.before.design.parts)
      assert.ok(Math.hypot(copy.x - existing.x, copy.y - existing.y) >= 43 - 1e-9, 'Duplicate leaves every ball clear');
    await historyCommit(
      page,
      watches,
      async () => {
        if (keyboard) await fragmentKeyboardLink(page, previous.id);
        else {
          await page.locator('#connect-selected').tap();
          await page.locator('#part-picker').selectOption(previous.id);
          await page.locator('#connect-selected').tap();
        }
      },
      undefined,
      'link',
    );
  }
  const result = historyState(watches[0]).design;
  assert.equal(result.parts.length, count);
  assert.equal(result.links.length, count - 1);
  for (const [index, link] of result.links.entries()) {
    const a = result.parts[index + 1],
      b = result.parts[index];
    assert.equal(link.from, a.id);
    assert.equal(link.to, b.id);
    assert.ok(Math.abs(link.length - Math.hypot(a.x - b.x, a.y - b.y)) < 1e-9);
  }
  fragmentTimings.push({
    operation: keyboard ? 'keyboard-construction' : 'touch-construction',
    parts: count,
    milliseconds: performance.now() - started,
  });
  return result;
}
