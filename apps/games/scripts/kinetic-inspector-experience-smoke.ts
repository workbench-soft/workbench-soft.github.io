import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { accessibleTarget } from './kinetic-a11y-focus.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { libraryShot } from './kinetic-library-browser-support.ts';
import { historyReady } from './kinetic-history-support.ts';
import { watchHistory } from './kinetic-history-observer.ts';
import { mobileBeltExperience } from './kinetic-inspector-belt-smoke.ts';

async function desktopGroups(page: Page) {
  await openPanel(page, 'inspector', false);
  const groups = page.locator('.inspector-group');
  assert.equal(await groups.count(), 6);
  const expanded = await groups.evaluateAll((nodes) => nodes.map((node) => (node as HTMLDetailsElement).open));
  assert.deepEqual(expanded, [true, false, false, false, false, false]);
  const stock = page.locator('.mission-parts .part:visible:not(:disabled)');
  assert.equal(await stock.count(), 1);
  const singleTile = await stock.boundingBox();
  const grid = await page.locator('.mission-parts').boundingBox();
  assert.ok(singleTile && grid && singleTile.width >= grid.width - 1, 'A single supplied part uses the full panel');
  assert.equal(await page.locator('.library-entry p').count(), 0, 'Task stock does not repeat placement instructions');
  const ids = await groups.evaluateAll((nodes) => nodes.map((node) => node.id));
  for (const id of ids) await accessibleTarget(page, '#' + id + ' > summary', 44);
  await page.locator('#inspector-connections > summary').press('Enter');
  assert.equal(await page.locator('#inspector-build').getAttribute('open'), '');
  assert.equal(await page.locator('#inspector-connections').getAttribute('open'), '');
  await accessibilitySmoke([page]);
  await libraryShot(page, 'inspector-overview-desktop');
}

async function phoneStock(page: Page) {
  for (const viewport of [
    { width: 320, height: 640 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await paint(page);
    await openPanel(page, 'library', false);
    assert.equal(await page.locator('#parts-search').isVisible(), false);
    const first = page.locator('.mission-part-choice:visible:not(:disabled)').first();
    await first.waitFor();
    const kind = await first.getAttribute('data-kind');
    assert.ok(kind);
    const choice = await accessibleTarget(page, '.mission-part-choice[data-kind="' + kind + '"]', 44);
    const info = await accessibleTarget(page, '.mission-part-rail-item:has([data-kind="' + kind + '"]) .mission-part-about', 44);
    assert.ok(info.x - choice.x - choice.width >= 7.99, 'Separate touch controls retain their 8px gap');
    assert.equal(await first.locator('svg').isVisible(), true);
    assert.match((await first.locator('[data-stock]').textContent()) ?? '', /^[1-9]\d*$/);
    await accessibleTarget(page, '#close-library', 44);
    await accessibilitySmoke([page]);
    await libraryShot(page, 'task-stock-' + viewport.width);
    const about = page.locator('.mission-part-rail-item:has([data-kind="' + kind + '"]) .mission-part-about');
    await about.tap();
    await page.locator('#mission-part-detail').waitFor();
    assert.equal(await about.getAttribute('aria-expanded'), 'true');
    await about.tap();
    await page.locator('#mission-part-detail').waitFor({ state: 'hidden' });
    await page.locator('#expand-library').tap();
    await accessibleTarget(page, '#parts-search', 44);
    await page.locator('.mission-parts-summary').waitFor();
    await page.locator('#expand-library').tap();
    await page.locator('#close-library').tap();
    assert.equal(await page.locator('#toggle-library').getAttribute('aria-expanded'), 'false');
  }
}

export async function inspectorExperienceSmoke(browser: Browser, origin: string) {
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const a = await desktop.newPage();
  const b = await mobile.newPage();
  const watch = watchHistory(b);
  const errors: string[] = [];
  for (const page of [a, b]) page.on('pageerror', (error) => errors.push(error.message));
  try {
    for (const page of [a, b]) {
      assert.equal((await page.goto(origin + '/games/kinetic/?new=1'))?.status(), 200);
      await connected(page);
      await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
    }
    await a.bringToFront();
    await desktopGroups(a);
    await b.bringToFront();
    await historyReady(b, watch);
    await phoneStock(b);
    await mobileBeltExperience(b, watch);
    assert.deepEqual(errors, []);
    console.log(
      'Kinetic inspector experience passed: desktop groups, first-screen phone stock and native belt authoring.',
    );
  } catch (error) {
    await Promise.allSettled([libraryShot(a, 'inspector-failure-desktop'), libraryShot(b, 'inspector-failure-mobile')]);
    throw error;
  } finally {
    await desktop.close();
    await mobile.close();
  }
}
