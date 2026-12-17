import { openFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyCommit, historyReverse, historySaved } from './kinetic-history-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { emptyFragmentWorkshop, fragmentPlace } from './kinetic-fragment-fixture-support.ts';
import { groupPoint, resetGroupView } from './kinetic-group-support.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { accessibleTarget } from './kinetic-a11y-focus.ts';
import { libraryShot } from './kinetic-library-browser-support.ts';

export async function mobileBeltExperience(page: Page, watch: HistoryWatch) {
  await openFreeWorkshop(page);
  await emptyFragmentWorkshop(page, [watch]);
  const from = await fragmentPlace(page, [watch], 'pulleyDrive', 380, 300);
  const to = await fragmentPlace(page, [watch], 'pulleySmall', 540, 300);
  await historySaved(page);
  await resetGroupView(page);
  const before = historyState(watch).design;
  await openPanel(page, 'inspector', false);
  await page.locator('#part-picker').selectOption(from);
  const action = page.locator('#context-connections');
  assert.equal(await action.textContent(), 'Belt connections');
  await action.tap();
  const start = page.locator('#connection-on-board');
  assert.equal(await start.evaluate((node) => node === document.activeElement), true);
  await page.locator('#connection-port').selectOption('axle');
  await start.scrollIntoViewIfNeeded();
  await accessibleTarget(page, '#connection-on-board', 44);
  const commands = watch.commands.length;
  await start.tap();
  await paint(page);
  assert.equal(await page.locator('#toggle-inspector').getAttribute('aria-expanded'), 'false');
  assert.equal(await page.locator('#board').evaluate((node) => node === document.activeElement), true);
  assert.equal(watch.commands.length, commands, 'Starting a connection does not submit a blueprint edit');
  const notice = page.locator('#notice').filter({ hasText: 'Ready to connect: 1' });
  await notice.waitFor();
  assert.ok(
    await notice.evaluate((node) => node.scrollHeight <= node.clientHeight + 1),
    'The complete short connection instruction fits without scrolling',
  );
  await accessibleTarget(page, '#quick-connect', 44);
  assert.ok(
    await page.locator('#quick-connect').evaluate((node) => {
      const text = document.createRange();
      text.selectNodeContents(node);
      return text.getClientRects().length === 1 && node.scrollWidth <= node.clientWidth + 1;
    }),
    'Cancel is a single readable line',
  );
  await libraryShot(page, 'belt-destination-phone');
  const target = before.parts.find((part) => part.id === to);
  assert.ok(target);
  const point = await groupPoint(page, target, false, before.parts);
  assert.equal(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, point), 'board');
  const connected = await historyCommit(page, [watch], () => page.touchscreen.tap(point.x, point.y), undefined, 'link');
  assert.equal(connected.after.design.links.length, 1);
  assert.equal(connected.after.design.links[0].type, 'belt');
  assert.deepEqual(
    new Set([connected.after.design.links[0].from, connected.after.design.links[0].to]),
    new Set([from, to]),
  );
  await page.locator('#quick-connect').tap();
  await historyReverse(page, [watch], 'undo', before);
  console.log('Inspector belt acceptance: exact source, visible mechanism, native touch, durable link and undo.');
}
