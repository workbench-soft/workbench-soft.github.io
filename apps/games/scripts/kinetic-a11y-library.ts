import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { nativeTabTo, nativeOpenPanel, accessibleTarget } from './kinetic-a11y-focus.ts';
import { accessibilityShot, saveAccessibilityEvidence } from './kinetic-a11y-evidence.ts';
import { auditAccessibility } from './kinetic-a11y-axe.ts';
import { selectedPartPalette } from './kinetic-a11y-selected-palette.ts';

export async function nativeLibraryChecks(page: Page, label: string, targets: Record<string, unknown>) {
  // Compact layouts open as a short rail. Part details need the expanded library.
  const expand = page.locator('#expand-library');
  if ((await expand.isVisible()) && (await expand.getAttribute('aria-expanded')) === 'false') {
    await nativeTabTo(page, '#expand-library');
    await page.keyboard.press('Enter');
  }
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
  assert.match(library, /button "Brass ball /);
  await saveAccessibilityEvidence(label + '-library-tree', { tree: library });
  await auditAccessibility(page, label + '-library');
  await accessibilityShot(page, label + '-library');
  const about = '[aria-label="About Brass ball"]';
  await nativeTabTo(page, about);
  targets.ballAbout = await accessibleTarget(page, about, 44);
  await page.keyboard.press('Enter');
  assert.equal(await page.locator(about).getAttribute('aria-expanded'), 'true');
  const expanded = await page.locator('#library-panel').ariaSnapshot();
  assert.match(expanded, /Material:/);
  assert.match(expanded, /44 × 44 px/);
  await auditAccessibility(page, label + '-part-about');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator(about).evaluate((node) => node === document.activeElement), true);
  await nativeTabTo(page, '[aria-label="Favorite Brass ball"]');
  targets.ballFavorite = await accessibleTarget(page, '[aria-label="Favorite Brass ball"]', 44);
  await nativeTabTo(page, '#parts-search', true);
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('Large reduction pulley (128 px)');
  await nativeTabTo(page, '[data-kind="pulleyGiant"]');
  targets.longPartName = await accessibleTarget(page, '[data-kind="pulleyGiant"]', 44);
  const pulleyAbout = page.getByLabel('About Large reduction pulley (128 px)', { exact: true });
  await pulleyAbout.press('Enter');
  const pulleySize = page.locator('#part-size-pulleyGiant');
  assert.equal(await pulleySize.isVisible(), true);
  assert.match(await pulleySize.innerText(), /128 × 128 px/);
  await accessibilityShot(page, label + '-long-library-name');
  await page.keyboard.press('Escape');
}
