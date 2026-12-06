import assert from 'node:assert/strict';
import type { Page, Worker } from 'playwright';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { nativeBrowserState } from './kinetic-a11y-native.ts';
import { nativeOpenPanel, nativeTabTo, nativeClosePanel, accessibleTarget } from './kinetic-a11y-focus.ts';
import { accessibilityObservations, accessibilityShot, viewportEvidence } from './kinetic-a11y-evidence.ts';
import { nativeWindowTransition, nativeWindowEvidence } from './kinetic-a11y-window.ts';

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
    const entry = await nativeWindowTransition(worker, 'fullscreen');
    const fullscreen = entry.observed;
    accessibilityObservations.push({ check: 'native-fullscreen-entry', ...entry });
    await page.waitForFunction(() => innerWidth > 1280 && matchMedia('(display-mode: fullscreen)').matches);
    assert.equal(await field.evaluate((node) => node.isConnected && node === document.activeElement), true);
    await accessibleTarget(page, '#close-library', 44);
    await accessibleTarget(page, '#play', 44);
    await accessibilityShot(page, 'native-fullscreen');
    const viewport = await viewportEvidence(page);
    assert.ok(Math.abs(viewport.innerWidth - fullscreen.window.width) <= 2);
    assert.ok(Math.abs(viewport.innerHeight - fullscreen.window.height) <= 2);
    await nativeClosePanel(page, 'library');
    const exit = await nativeWindowTransition(worker, 'normal');
    const restored = exit.observed;
    accessibilityObservations.push({ check: 'native-fullscreen-exit', ...exit });
    assert.deepEqual([restored.window.width, restored.window.height], [before.window.width, before.window.height]);
    await nativeTabTo(page, '#toggle-library');
    assert.equal(await page.locator('#parts-search').inputValue(), 'Ball');
    assert.deepEqual(historyState(watch).design, design);
    assert.equal(watch.commands.length, count, 'Fullscreen and its native exit never edit the workshop');
    accessibilityObservations.push({ check: 'native-browser-fullscreen-exit', before, entry, exit, viewport });
    await accessibilityShot(page, 'native-fullscreen-exit');
  } catch (error) {
    await nativeWindowEvidence(page, worker, 'native-fullscreen-error');
    throw error;
  } finally {
    await field.dispose();
    await nativeBrowserState(worker, { normalWindow: true });
  }
}
