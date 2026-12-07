import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { groupPoint, resetGroupView } from './kinetic-group-support.ts';
import { historyCommit, historyReverse, historySaved } from './kinetic-history-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { accessibleTarget } from './kinetic-a11y-focus.ts';
import { paint, closePanels } from './kinetic-panel-smoke-support.ts';
import type { PortFixture } from './kinetic-port-fixture.ts';
import { portActivate, portDestination, portSelect } from './kinetic-port-support.ts';
import { portCandidate } from '../src/kinetic/port-authoring-candidate.ts';
import { markerPixels } from './kinetic-connection-marker-check.ts';
import { fitCamera, sceneBounds } from '../src/kinetic/viewport-fit.ts';
import { sceneOutsideView } from '../src/kinetic/workbench-bounds.ts';

export async function quickConnectionSmoke(page: Page, watches: HistoryWatch[], ids: PortFixture, touch = false) {
  await page.bringToFront();
  await historySaved(page);
  await resetGroupView(page);
  const control = page.locator('#quick-connect');
  const baseline = historyState(watches[0]).design;
  const first = baseline.parts.find((part) => part.id === ids.source);
  const second = baseline.parts.find((part) => part.id === ids.gate);
  assert.ok(first && second);
  const rect = await page.locator('#board').boundingBox();
  assert.ok(rect);
  const reset = fitCamera(sceneBounds([]), rect.width, rect.height, 1);
  assert.ok(sceneOutsideView(sceneBounds(baseline.parts), { ...reset, width: rect.width, height: rect.height }));
  const point = async (part: { x: number; y: number }) => {
    const p = await groupPoint(page, part, false, baseline.parts);
    assert.equal(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, p), 'board');
    if (touch) await page.touchscreen.tap(p.x, p.y);
    else await page.mouse.click(p.x, p.y);
  };
  const activate = () => (touch ? control.tap() : control.click());
  await accessibleTarget(page, '#quick-connect', 44);
  await activate();
  await paint(page);
  assert.equal(await control.getAttribute('data-connecting'), 'true');
  assert.equal(await page.locator('#board').evaluate((node) => node === document.activeElement), true);
  const count = watches[0].commands.length;
  const beforeMarker = await markerPixels(page, second, baseline.parts);
  await point(first);
  const notice = page.locator('#notice');
  await notice.filter({ hasText: 'Choose the second part' }).waitFor();
  const compatible = baseline.parts.filter((part) => portCandidate(baseline, -1, first.id, part.id)).length;
  assert.ok(compatible >= 2);
  await notice.filter({ hasText: 'Ready to connect: ' + compatible }).waitFor();
  await paint(page);
  assert.ok(
    (await markerPixels(page, second, baseline.parts)) > beforeMarker,
    'Canvas draws the green check at a compatible part',
  );
  assert.equal(await page.locator('#part-picker').inputValue(), ids.source, 'The clicked source is selected');
  assert.equal(watches[0].commands.length, count, 'Choosing the first part sends no edit');
  const link = await historyCommit(page, watches, () => point(second), undefined, 'link');
  const actualLinks = link.after.design.links.map((item) => [item.from, item.to, item.type]);
  assert.deepEqual(actualLinks, [[ids.source, ids.gate, 'wire']]);
  await activate();
  assert.equal(await control.getAttribute('data-connecting'), 'false');
  assert.equal(await page.locator('#select').getAttribute('aria-pressed'), 'true');
  await historyReverse(page, watches, 'undo', baseline);
  if (!touch) await keyboardConnection(page, watches, ids);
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

async function keyboardConnection(page: Page, watches: HistoryWatch[], ids: PortFixture) {
  const group = page.locator('#inspector-connections');
  if ((await group.getAttribute('open')) !== null) await group.locator('summary').click();
  const baseline = historyState(watches[0]).design;
  await portActivate(page, '#quick-connect');
  assert.equal(await group.getAttribute('open'), '');
  assert.equal(await page.locator('#part-picker').evaluate((node) => node === document.activeElement), true);
  await portSelect(page, '#part-picker', ids.source);
  await portSelect(page, '#connection-port', 'signal-out');
  await portActivate(page, '#connect-selected');
  await portDestination(page, ids.gate, 'signal-in');
  const result = await historyCommit(page, watches, () => portActivate(page, '#connect-selected'), undefined, 'link');
  const actualLinks = result.after.design.links.map((item) => [item.from, item.to, item.type]);
  assert.deepEqual(actualLinks, [[ids.source, ids.gate, 'wire']]);
  await portActivate(page, '#quick-connect');
  assert.equal(await page.locator('#quick-connect').getAttribute('data-connecting'), 'false');
  assert.equal(await page.locator('#quick-connect').evaluate((node) => node === document.activeElement), true);
  await historyReverse(page, watches, 'undo', baseline);
  console.log('Quick connection: native keyboard authored and undid a real link from the closed inspector group.');
}
