import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { dispatchTouch, withCameraTouch } from './kinetic-camera-support.ts';
import { assertNoticeClear, closePanels, paint, visibleControl } from './kinetic-panel-smoke-support.ts';
import { atomicTranslation, latest, type GroupWatch } from './kinetic-group-observer.ts';
import { expectGroup, groupBox, groupPoint, groupShot, openGroup, resetGroupView } from './kinetic-group-support.ts';

export async function groupMobileSmoke(page: Page, watches: GroupWatch[], ids: string[]) {
  const pair = ids.slice(0, 2);
  await resetGroupView(page);
  await openGroup(page);
  if (await page.locator('#clear-selection').isEnabled()) await page.locator('#clear-selection').tap();
  for (const id of pair) await groupBox(page, id).tap();
  await expectGroup(page, pair);
  console.log('Group mobile: native checkbox taps and one atomic nudge');
  await atomicTranslation(watches, pair, () => page.locator('#move-right').tap(), { dx: 10, dy: 0 });
  const checkbox = groupBox(page, pair[1]);
  const node = await checkbox.elementHandle();
  assert.ok(node);
  console.log('Group mobile: mounted checklist, six viewports and short-height focus');
  for (const [width, height] of [
    [360, 640],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1280, 800],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await paint(page);
    await openGroup(page);
    await checkbox.scrollIntoViewIfNeeded();
    await visibleControl(page, checkbox);
    await visibleControl(page, page.locator('#play'));
    if (width <= 850) {
      await visibleControl(page, page.locator('#close-inspector'));
      await assertNoticeClear(page, 'inspector');
    }
    assert.equal(
      await node.evaluate((element) => element.isConnected),
      true,
      'Resizing preserves the mounted checkbox',
    );
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await expectGroup(page, pair);
    await groupShot(page, `selection-${width}x${height}`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.studio-layout[data-layout="compact"]').waitFor();
  await paint(page);
  await openGroup(page);
  await checkbox.focus();
  await page.setViewportSize({ width: 390, height: 360 });
  await paint(page);
  await checkbox.scrollIntoViewIfNeeded();
  assert.equal(await node.evaluate((element) => element === document.activeElement && element.isConnected), true);
  for (const control of [checkbox, page.locator('#close-inspector'), page.locator('#play')])
    await visibleControl(page, control);
  await assertNoticeClear(page, 'inspector');
  await groupShot(page, 'selection-390x360');
  await node.dispose();
  await page.setViewportSize({ width: 390, height: 844 });
  await closePanels(page);
  await resetGroupView(page);
  await page.locator('#view-options').selectOption('fit-selection');
  const selected = latest(watches[0]).design.parts.filter((part) => pair.includes(part.id));
  const point = await groupPoint(
    page,
    selected.find((part) => part.id === pair[0])!,
    false,
    selected,
  );
  console.log('Group mobile: two/three-finger cancellation followed by a fresh touch translation');
  const baseline = watches.map((watch) => watch.edits.length);
  await withCameraTouch(page, async (session) => {
    const first = { id: 31, ...point };
    await dispatchTouch(session, 'touchStart', [first]);
    await dispatchTouch(session, 'touchMove', [{ ...first, x: first.x + 24 }]);
    const contacts = [
      { ...first, x: first.x + 24 },
      { id: 32, x: first.x + 60, y: first.y + 55 },
    ];
    await dispatchTouch(session, 'touchStart', contacts);
    await dispatchTouch(session, 'touchStart', [...contacts, { id: 33, x: first.x + 30, y: first.y - 45 }]);
    await dispatchTouch(session, 'touchEnd');
  });
  assert.deepEqual(
    watches.map((watch) => watch.edits.length),
    baseline,
  );
  await expectGroup(page, pair);
  await atomicTranslation(watches, pair, () =>
    withCameraTouch(page, async (session) => {
      await dispatchTouch(session, 'touchStart', [{ id: 34, ...point }]);
      await dispatchTouch(session, 'touchMove', [{ id: 34, x: point.x + 30, y: point.y }]);
      await dispatchTouch(session, 'touchEnd');
    }),
  );
}
