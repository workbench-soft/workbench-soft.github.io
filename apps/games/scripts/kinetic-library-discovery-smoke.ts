import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { openPanel, visibleControl } from './kinetic-panel-smoke-support.ts';
import { libraryMissionSmoke, libraryUnavailableTouch } from './kinetic-library-mission-smoke.ts';
import { libraryStateSmoke } from './kinetic-library-state-smoke.ts';
import { libraryLayoutSmoke } from './kinetic-library-layout-smoke.ts';
import { libraryProfile } from './kinetic-library-profile.ts';
import { libraryInventoryProfile } from './kinetic-library-inventory-profile.ts';
import { libraryDomStress } from './kinetic-library-dom-stress.ts';
import { libraryShot } from './kinetic-library-browser-support.ts';

export async function libraryDiscoverySmoke(source: Page) {
  const browser = source.context().browser();
  assert.ok(browser);
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const a = await desktop.newPage();
  const b = await mobile.newPage();
  const errors: string[] = [];
  for (const page of [a, b]) page.on('pageerror', (error) => errors.push(error.message));
  try {
    await a.goto(new URL('/games/kinetic/?new=1', source.url()).href);
    await connected(a);
    await a.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
    await b.goto(a.url());
    await connected(b);
    await openPanel(b, 'library');
    assert.equal(await b.locator('#parts-search').isVisible(), false);
    assert.equal(await b.locator('#library-results').count(), 0, 'Quick mission rail omits catalogue results');
    const firstPart = b.locator('.mission-part-rail .mission-part-choice:visible:not(:disabled)').first();
    await visibleControl(b, firstPart);
    assert.equal(await firstPart.locator('svg').isVisible(), true);
    await libraryShot(b, 'mission-parts-first-mobile');
    await b.locator('#close-library').click();
    await libraryMissionSmoke(a);
    const inventory = await libraryInventoryProfile(a, 'hamster');
    await openPanel(b, 'library');
    await b.waitForFunction(
      () => document.querySelector('.mission-part-rail [data-kind="hamster"] [data-stock]')?.textContent === '0',
    );
    assert.equal(await b.locator('.mission-part-rail [data-kind="hamster"]').isDisabled(), true);
    for (const page of [a, b]) {
      await openPanel(page, 'library');
      const expand = page.locator('#expand-library[aria-expanded="false"]');
      if (await expand.isVisible()) await expand.click();
      assert.equal(await page.locator('[data-kind="hamster"]').isDisabled(), true);
      const summary = page.locator('#library-options > summary');
      if ((await page.locator('#library-options').getAttribute('open')) === null && (await summary.isVisible()))
        await summary.click();
      await page.getByRole('checkbox', { name: 'Available only', exact: true }).check();
      await page.locator('[data-kind="hamster"]').waitFor({ state: 'hidden' });
      await page.getByRole('checkbox', { name: 'Available only', exact: true }).uncheck();
      await page.locator('[data-kind="hamster"]').waitFor({ state: 'visible' });
    }
    await libraryShot(a, 'mission-exhausted');
    await libraryUnavailableTouch(b);
    const mission = await a.locator('#current-mission').textContent();
    assert.ok(mission, 'The current mission stays labelled');
    await a.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
    for (const page of [a, b]) {
      assert.equal(await page.locator('#free-workshop, #level').count(), 0);
      assert.equal(await page.locator('#current-mission').textContent(), mission);
      await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
      await page.locator('#kinetic-home').click();
      await page.locator('[data-menu-mode="workshop"]').click();
      await connected(page);
      await page.locator('#objective').waitFor({ state: 'detached' });
      await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
      await openPanel(page, 'library');
    }
    const actual = await libraryProfile(a);
    const synthetic = await libraryDomStress(a);
    console.log('Library profile: ' + JSON.stringify({ actual, inventory, synthetic }));
    await libraryStateSmoke(a);
    await libraryLayoutSmoke(b);
    assert.deepEqual(errors, []);
    console.log(
      'Library discovery passed: material/purpose/synonyms, mission reveal, stock, native keyboard/touch, focus, persistence and layouts.',
    );
  } catch (error) {
    await Promise.allSettled([libraryShot(a, 'failure-desktop'), libraryShot(b, 'failure-mobile')]);
    throw error;
  } finally {
    await desktop.close();
    await mobile.close();
  }
}
