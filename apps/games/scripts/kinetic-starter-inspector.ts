import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { accessibleTarget } from './kinetic-a11y-focus.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { historyCommit } from './kinetic-history-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';

export async function inspectorDefaults(page: Page) {
  await openPanel(page, 'inspector', false);
  const groups = page.locator('.inspector-group');
  assert.equal(await groups.count(), 6);
  const open = await groups.evaluateAll((nodes) => nodes.map((node) => (node as HTMLDetailsElement).open));
  assert.deepEqual(open, [true, false, false, false, false, false]);
  assert.equal(await page.locator('#save-status').isVisible(), true);
  assert.equal(await page.locator('#part-picker').isVisible(), true);
}

export async function starterInspectorSmoke(page: Page, watch: HistoryWatch) {
  await inspectorDefaults(page);
  const ramp = historyState(watch).design.parts.find((part) => part.kind === 'ramp');
  assert.ok(ramp);
  assert.equal(await page.locator('#part-picker').inputValue(), ramp.id);
  const before = historyState(watch).design;
  const move = await historyCommit(page, [watch], () => page.locator('#move-right').click(), undefined, 'edit');
  const moved = move.after.design.parts.find((part) => part.id === ramp.id);
  assert.ok(moved && moved.x > ramp.x, 'Basic movement stays directly accessible');
  const rotate = await historyCommit(page, [watch], () => page.locator('#rotate-right').click(), undefined, 'edit');
  const rotated = rotate.after.design.parts.find((part) => part.id === ramp.id);
  assert.ok(rotated && rotated.a > ramp.a, 'Basic rotation stays directly accessible');
  assert.equal(rotate.after.design.parts.length, before.parts.length);
  const selector = '#inspector-connections > summary';
  const summary = page.locator(selector);
  const port = page.locator('#connection-port');
  const original = await port.elementHandle();
  await summary.scrollIntoViewIfNeeded();
  await accessibleTarget(page, selector, 44);
  await summary.press('Enter');
  await port.waitFor({ state: 'visible' });
  assert.equal(await page.locator('#inspector-build').getAttribute('open'), '');
  const focused = await summary.evaluate((node) => node === document.activeElement && node.matches(':focus-visible'));
  assert.equal(focused, true);
  await page.locator('#close-inspector').click();
  await openPanel(page, 'inspector', false);
  await port.waitFor({ state: 'visible' });
  assert.equal(await port.evaluate((node, prior) => node === prior, original), true);
  await page.setViewportSize({ width: 390, height: 844 });
  await paint(page);
  await openPanel(page, 'inspector', false);
  await summary.scrollIntoViewIfNeeded();
  await accessibleTarget(page, selector, 44);
  await summary.tap();
  await port.waitFor({ state: 'hidden' });
  await summary.tap();
  await port.waitFor({ state: 'visible' });
  assert.equal(await port.evaluate((node, prior) => node === prior, original), true);
  await accessibilitySmoke([page]);
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await summary.scrollIntoViewIfNeeded();
  await accessibleTarget(page, selector, 44);
  await accessibilitySmoke([page]);
  await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' });
  await original?.dispose();
  await page.setViewportSize({ width: 1280, height: 800 });
  await paint(page);
  await openPanel(page, 'library');
}
