import assert from 'node:assert/strict';
import type { Page, Worker } from 'playwright';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { nativeBrowserState, waitNativeWindow } from './kinetic-a11y-native.ts';
import { nativeOpenPanel, nativeTabTo, nativeClosePanel, accessibleTarget } from './kinetic-a11y-focus.ts';
import { accessibilityObservations, accessibilityShot, viewportEvidence } from './kinetic-a11y-evidence.ts';
import { nativeWindowKeys, nativeWindowEvidence } from './kinetic-a11y-window.ts';

export async function nativeFullscreen(page: Page, worker: Worker, watch: HistoryWatch) {
  const before = await nativeBrowserState(worker);
  assert.equal(before.window.state, 'normal');
  const design = historyState(watch).design,
    count = watch.commands.length;
  await page.bringToFront();
  await nativeOpenPanel(page, 'library');
  await nativeTabTo(page, '#parts-search');
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('Ball');
  const field = await page.locator('#parts-search').elementHandle();
  assert.ok(field);
  try {
    await nativeWindowEvidence(page, worker, 'native-fullscreen-before');
    nativeWindowKeys(['F11']);
    const fullscreen = await waitNativeWindow(worker, 'fullscreen');
    await page.waitForFunction(() => innerWidth > 1280);
    assert.equal(await field.evaluate((node) => node.isConnected && node === document.activeElement), true);
    await accessibleTarget(page, '#close-library', 44);
    await accessibleTarget(page, '#play', 44);
    await accessibilityShot(page, 'native-fullscreen');
    const viewport = await viewportEvidence(page);
    await nativeClosePanel(page, 'library');
    nativeWindowKeys(['F11']);
    const restored = await waitNativeWindow(worker, 'normal');
    assert.deepEqual([restored.window.width, restored.window.height], [before.window.width, before.window.height]);
    await nativeTabTo(page, '#toggle-library');
    assert.equal(await page.locator('#parts-search').inputValue(), 'Ball');
    assert.deepEqual(historyState(watch).design, design);
    assert.equal(watch.commands.length, count, 'Fullscreen and its native exit never edit the workshop');
    accessibilityObservations.push({ check: 'native-F11-fullscreen-exit', before, fullscreen, restored, viewport });
    await accessibilityShot(page, 'native-fullscreen-exit');
  } catch (error) {
    await nativeWindowEvidence(page, worker, 'native-fullscreen-error');
    throw error;
  } finally {
    await field.dispose();
    await nativeBrowserState(worker, { normalWindow: true });
  }
}
