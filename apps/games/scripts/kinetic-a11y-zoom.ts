import assert from 'node:assert/strict';
import type { Page, Worker } from 'playwright';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { nativeBrowserState } from './kinetic-a11y-native.ts';
import { nativeOpenPanel, nativeTabTo, nativeClosePanel } from './kinetic-a11y-focus.ts';
import { accessibilityObservations, accessibilityShot, viewportEvidence } from './kinetic-a11y-evidence.ts';

export async function nativeZoom(page: Page, worker: Worker, watch: HistoryWatch, factor: 1 | 2 | 4, label: string) {
  await nativeOpenPanel(page, 'inspector');
  await nativeTabTo(page, '#precise-x');
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('777.5');
  const field = await page.locator('#precise-x').elementHandle();
  assert.ok(field);
  const baseline = await viewportEvidence(page),
    before = await nativeBrowserState(worker);
  assert.equal(before.zoom, 1);
  assert.deepEqual([before.window.width, before.window.height], [1280, 1024]);
  assert.equal(baseline.viewport?.scale, 1);
  const sent = watch.commands.length;
  const native = await nativeBrowserState(worker, { zoom: factor });
  await page.waitForFunction((expected) => Math.abs(innerWidth - expected) <= 2, baseline.innerWidth / factor);
  await paint(page);
  const viewport = await viewportEvidence(page);
  accessibilityObservations.push({ check: 'native-browser-zoom', label, factor, before, native, baseline, viewport });
  await accessibilityShot(page, label + '-native-zoom');
  assert.ok(Math.abs(native.zoom - factor) < 0.000001, 'Chrome confirms the actual tab zoom');
  assert.deepEqual(
    [native.window.width, native.window.height, native.window.left, native.window.top],
    [before.window.width, before.window.height, before.window.left, before.window.top],
    'The browser window stays fixed while native zoom changes',
  );
  assert.ok(Math.abs(viewport.devicePixelRatio / baseline.devicePixelRatio - factor) < 0.01);
  assert.equal(
    viewport.viewport?.scale,
    baseline.viewport?.scale,
    'Native zoom does not substitute visual pinch scale',
  );
  assert.ok(viewport.documentWidth <= viewport.innerWidth, 'Browser zoom creates no horizontal page overflow');
  assert.equal(await field.evaluate((node) => node.isConnected), true, 'Zoom preserves the mounted form control');
  assert.equal(await page.locator('#precise-x').inputValue(), '777.5', 'Zoom preserves an unsubmitted decimal draft');
  const open = (await page.locator('#toggle-inspector').getAttribute('aria-expanded')) === 'true';
  assert.equal(
    await page.evaluate(() => document.activeElement?.id),
    open ? 'precise-x' : 'toggle-inspector',
    'Focus stays in the field or returns to its panel toggle when the breakpoint closes that panel',
  );
  assert.equal(watch.commands.length, sent, 'Browser zoom and draft typing do not edit the room');
  await field.dispose();
  if (open) await nativeClosePanel(page, 'inspector');
}
