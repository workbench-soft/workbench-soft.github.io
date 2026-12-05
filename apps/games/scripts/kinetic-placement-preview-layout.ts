import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel, paint, visibleControl } from './kinetic-panel-smoke-support.ts';
import { previewKind, placementShot, placementTarget } from './kinetic-placement-preview-support.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';

export async function placementLayoutSmoke(page: Page) {
  await previewKind(page, 'ramp', '45');
  const angle = page.locator('#placement-angle');
  const node = await angle.elementHandle();
  for (const [width, height] of [
    [360, 640],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1280, 800],
    [1920, 1080],
    [320, 640],
    [390, 360],
  ]) {
    await page.setViewportSize({ width, height });
    await paint(page);
    await openPanel(page, 'inspector');
    assert.equal(await angle.inputValue(), '45', 'Responsive changes preserve the preview draft');
    assert.equal(await angle.evaluate((current, previous) => current === previous, node), true);
    for (const id of [
      'placement-angle',
      'placement-rotate-left',
      'placement-rotate-right',
      'place-center',
      'placement-cancel',
    ])
      await placementTarget(page, page.locator('#' + id));
    await visibleControl(page, page.locator('#play'));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await angle.focus();
    await angle.scrollIntoViewIfNeeded();
    await placementShot(page, `controls-${width}x${height}`);
    if (width === 390 && height === 844) await accessibilitySmoke([page]);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await paint(page);
  await openPanel(page, 'inspector');
  await page.locator('#inspector-resizer').press('Home');
  for (const id of [
    'placement-angle',
    'placement-rotate-left',
    'placement-rotate-right',
    'place-center',
    'placement-cancel',
  ])
    await placementTarget(page, page.locator('#' + id));
  await angle.focus();
  await angle.scrollIntoViewIfNeeded();
  await placementShot(page, 'minimum-panel-width');
  await accessibilitySmoke([page]);
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await placementShot(page, 'forced-colors');
  await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' });
  await page.locator('#placement-cancel').tap();
  await angle.waitFor({ state: 'detached' });
  assert.equal(await page.locator('#place-center').isDisabled(), true);
  await node?.dispose();
}
