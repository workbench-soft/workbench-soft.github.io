import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { groupPoint, resetGroupView } from './kinetic-group-support.ts';
import { historyCommit, historyReverse, historySaved } from './kinetic-history-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { accessibleTarget } from './kinetic-a11y-focus.ts';
import { paint, closePanels } from './kinetic-panel-smoke-support.ts';
import type { PortFixture } from './kinetic-port-fixture.ts';

export async function quickConnectionSmoke(page: Page, watches: HistoryWatch[], ids: PortFixture, touch = false) {
  await historySaved(page);
  await resetGroupView(page);
  const control = page.locator('#quick-connect');
  const baseline = historyState(watches[0]).design;
  const first = baseline.parts.find((part) => part.id === ids.source);
  const second = baseline.parts.find((part) => part.id === ids.gate);
  assert.ok(first && second);
  const point = async (part: { x: number; y: number }) => {
    const p = await groupPoint(page, part);
    assert.equal(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, p), 'board');
    if (touch) await page.touchscreen.tap(p.x, p.y);
    else await page.mouse.click(p.x, p.y);
  };
  const activate = () => (touch ? control.tap() : control.press('Enter'));
  await accessibleTarget(page, '#quick-connect', 44);
  await activate();
  assert.equal(await control.getAttribute('data-connecting'), 'true');
  assert.equal(await page.locator('#board').evaluate((node) => node === document.activeElement), true);
  const count = watches[0].commands.length;
  await point(first);
  await page.locator('#notice').filter({ hasText: 'Choose the second part' }).waitFor();
  assert.equal(watches[0].commands.length, count, 'Choosing the first part sends no edit');
  const link = await historyCommit(page, watches, () => point(second), undefined, 'link');
  assert.deepEqual(link.after.design.links.map((item) => [item.from, item.to, item.type]), [
    [ids.source, ids.gate, 'wire'],
  ]);
  await activate();
  assert.equal(await control.getAttribute('data-connecting'), 'false');
  assert.equal(await page.locator('#select').getAttribute('aria-pressed'), 'true');
  await historyReverse(page, watches, 'undo', baseline);
  if (touch) {
    const original = page.viewportSize();
    assert.ok(original);
    await page.setViewportSize({ width: 320, height: 640 });
    await paint(page);
    await closePanels(page);
    await accessibleTarget(page, '#quick-connect', 44);
    await control.tap();
    await control.tap();
    await page.setViewportSize(original);
    await paint(page);
  }
}
