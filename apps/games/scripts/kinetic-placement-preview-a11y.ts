import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { nativeTabTo, nativeOpenPanel, nativeClosePanel, accessibleTarget } from './kinetic-a11y-focus.ts';
import { accessibilityShot, accessibilityObservations } from './kinetic-a11y-evidence.ts';
import { auditAccessibility } from './kinetic-a11y-axe.ts';

export async function nativePlacementPreview(page: Page, watch: HistoryWatch, label: string) {
  const before = historyState(watch),
    commandCount = watch.commands.length;
  const targets: Record<string, unknown> = {};
  await nativeClosePanel(page, 'inspector');
  await nativeOpenPanel(page, 'library');
  await nativeTabTo(page, '#parts-search');
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('Ramp');
  await nativeTabTo(page, '[data-kind="ramp"]');
  await page.keyboard.press('Enter');
  await nativeOpenPanel(page, 'inspector');
  await nativeTabTo(page, '#placement-angle');
  targets.angle = await accessibleTarget(page, '#placement-angle', 44);
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('31.5');
  assert.equal(await page.locator('#placement-angle').inputValue(), '31.5');
  assert.equal(await page.locator('#placement-angle').getAttribute('aria-invalid'), 'false');
  await nativeTabTo(page, '#placement-rotate-left', true);
  targets.left = await accessibleTarget(page, '#placement-rotate-left', 44);
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#placement-angle').inputValue(), '16.5');
  await nativeTabTo(page, '#placement-rotate-right');
  targets.right = await accessibleTarget(page, '#placement-rotate-right', 44);
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#placement-angle').inputValue(), '31.5');
  await accessibilityShot(page, label + '-placement-angle');
  await nativeTabTo(page, '#place-center');
  targets.centre = await accessibleTarget(page, '#place-center', 44);
  assert.match((await page.locator('#placement-description').textContent()) ?? '', /31\.5°/);
  await accessibilityShot(page, label + '-placement-centre');
  await auditAccessibility(page, label + '-placement');
  await nativeTabTo(page, '#placement-cancel');
  targets.cancel = await accessibleTarget(page, '#placement-cancel', 44);
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#placement-angle').count(), 0);
  assert.equal(await page.locator('#board').evaluate((node) => node === document.activeElement), true);
  assert.equal(watch.commands.length, commandCount, 'Preview controls and cancellation send no scene edit');
  assert.equal(historyState(watch).rev, before.rev);
  assert.deepEqual(historyState(watch).design, before.design);
  accessibilityObservations.push({ check: 'native-placement-angle-and-cancellation', label, targets });
}
