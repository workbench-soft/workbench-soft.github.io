import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { nativeTabTo, nativeOpenPanel, accessibleTarget } from './kinetic-a11y-focus.ts';
import { accessibilityShot, saveAccessibilityEvidence } from './kinetic-a11y-evidence.ts';
import { auditAccessibility } from './kinetic-a11y-axe.ts';
import { selectedPartPalette } from './kinetic-a11y-selected-palette.ts';

export async function nativeLibraryChecks(page: Page, label: string, targets: Record<string, unknown>) {
  await nativeTabTo(page, '#parts-search');
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('Ball');
  assert.equal(await page.locator('#parts-search').inputValue(), 'Ball');
  await nativeTabTo(page, '[data-kind="ball"]');
  targets.ball = await accessibleTarget(page, '[data-kind="ball"]', 44);
  if (await page.evaluate(() => matchMedia('(forced-colors: active)').matches)) {
    await page.keyboard.press('Enter');
    await nativeOpenPanel(page, 'library');
    await nativeTabTo(page, '[data-kind="ball"]');
    await saveAccessibilityEvidence(label + '-selected-part-palette', await selectedPartPalette(page));
  }
  const library = await page.locator('#library-panel').ariaSnapshot();
  assert.match(library, /searchbox "Find parts"/);
  assert.match(library, /button "Brass ball,[^\n"]+×[^\n"]+px"/);
  await saveAccessibilityEvidence(label + '-library-tree', { tree: library });
  await auditAccessibility(page, label + '-library');
  await accessibilityShot(page, label + '-library');
  const about = '[aria-label="About Brass ball"]';
  await nativeTabTo(page, about);
  targets.ballAbout = await accessibleTarget(page, about, 44);
  await page.keyboard.press('Enter');
  assert.equal(await page.locator(about).evaluate((node) => (node.parentElement as HTMLDetailsElement).open), true);
  assert.match(await page.locator('#library-panel').ariaSnapshot(), /Material:/);
  await page.keyboard.press('Enter');
  await nativeTabTo(page, '[aria-label="Favorite Brass ball"]');
  targets.ballFavorite = await accessibleTarget(page, '[aria-label="Favorite Brass ball"]', 44);
  await nativeTabTo(page, '#parts-search', true);
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('Large reduction pulley (128 px)');
  await nativeTabTo(page, '[data-kind="pulleyGiant"]');
  targets.longPartName = await accessibleTarget(page, '[data-kind="pulleyGiant"]', 44);
  assert.match(await page.locator('[data-kind="pulleyGiant"]').innerText(), /128 × 128 px/);
  await accessibilityShot(page, label + '-long-library-name');
}
