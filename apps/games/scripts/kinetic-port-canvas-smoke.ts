import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyCommit, historyReverse, historySaved } from './kinetic-history-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { groupPoint, resetGroupView } from './kinetic-group-support.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { accessibleTarget } from './kinetic-a11y-focus.ts';
import type { PortFixture } from './kinetic-port-fixture.ts';
import { portShot } from './kinetic-port-support.ts';

export async function canvasConnectionSmoke(page: Page, watches: HistoryWatch[], ids: PortFixture, touch = false) {
  await page.bringToFront();
  await historySaved(page);
  await resetGroupView(page);
  const baseline = historyState(watches[0]).design;
  const target = baseline.parts.find((part) => part.id === ids.source);
  assert.ok(target);
  await openPanel(page, 'inspector');
  await page.locator('#part-picker').selectOption(ids.latch);
  await page.locator('#connection-port').selectOption('reset');
  const button = page.locator('#connection-on-board');
  const activate = () => (touch ? button.tap() : button.click());
  if (touch) {
    await page.locator('#connect-selected').tap();
    assert.equal(await button.textContent(), 'Choose destination on mechanism');
  } else assert.equal(await button.textContent(), 'Connect on mechanism');
  await button.scrollIntoViewIfNeeded();
  await accessibleTarget(page, '#connection-on-board', 44);
  const commands = watches[0].commands.length;
  await activate();
  await paint(page);
  if (touch) assert.equal(await page.locator('#toggle-inspector').getAttribute('aria-expanded'), 'false');
  assert.equal(await page.locator('#board').evaluate((node) => node === document.activeElement), true);
  assert.equal(await page.locator('#quick-connect').getAttribute('data-connecting'), 'true');
  assert.match((await page.locator('#connection-source').textContent()) ?? '', /RESET input/);
  assert.match((await page.locator('#notice').textContent()) ?? '', /Choose the second part/);
  assert.equal(watches[0].commands.length, commands, 'Opening the canvas submits no edit');
  await portShot(page, touch ? 'resume-on-mechanism-mobile' : 'start-on-mechanism-desktop');
  const point = await groupPoint(page, target, false, baseline.parts);
  assert.equal(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, point), 'board');
  const connected = await historyCommit(
    page,
    watches,
    () => (touch ? page.touchscreen.tap(point.x, point.y) : page.mouse.click(point.x, point.y)),
    undefined,
    'link',
  );
  assert.equal(connected.after.design.links.length, baseline.links.length + 1);
  assert.ok(
    connected.after.design.links.some(
      (link) => link.from === ids.source && link.to === ids.latch && link.targetPort === 'reset',
    ),
    'The exact staged RESET port is preserved through the canvas handoff',
  );
  await page.locator('#quick-connect').click();
  await historyReverse(page, watches, 'undo', baseline);
  console.log('Canvas connection handoff preserved exact RESET port and committed only after destination activation.');
}
