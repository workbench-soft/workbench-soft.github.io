import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit } from './kinetic-history-support.ts';
import { fragmentInsert, fragmentTimings } from './kinetic-fragment-support.ts';
import { fragmentKeyboardLast, fragmentKeyboardLink, fragmentTab } from './kinetic-fragment-keyboard-support.ts';

export function normalizedChain(design: Blueprint) {
  const first = design.parts[0];
  const ids = new Map(design.parts.map((part, index) => [part.id, index]));
  return {
    parts: design.parts.map((part, id) => ({ ...part, id, x: part.x - first.x, y: part.y - first.y })),
    links: design.links.map((link, id) => ({ ...link, id, from: ids.get(link.from), to: ids.get(link.to) })),
  };
}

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
    assert.equal(inserted.fragment.parts[0].x, previous.x + 24, 'Duplicate applies the exact horizontal offset');
    assert.equal(inserted.fragment.parts[0].y, previous.y + 24, 'Duplicate applies the exact vertical offset');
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
    assert.equal(link.from, result.parts[index + 1].id);
    assert.equal(link.to, result.parts[index].id);
    assert.ok(Math.abs(link.length - Math.hypot(24, 24)) < 1e-9);
  }
  fragmentTimings.push({
    operation: keyboard ? 'keyboard-construction' : 'touch-construction',
    parts: count,
    milliseconds: performance.now() - started,
  });
  return result;
}
