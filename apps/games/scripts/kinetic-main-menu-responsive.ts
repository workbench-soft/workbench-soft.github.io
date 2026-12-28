import { checkMenuControls } from './kinetic-menu-controls.ts';
import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { menuMissionLoadSmoke } from './kinetic-menu-mission-load.ts';
import { startupSmoke } from './kinetic-startup-smoke.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';

export async function responsiveMainMenu(browser: Browser, origin: string) {
  await startupSmoke(browser, origin);
  await menuMissionLoadSmoke(browser, origin);
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 320, height: 640 },
    { width: 320, height: 568 },
    { width: 844, height: 390 },
  ]) {
    const context = await browser.newContext({ viewport, hasTouch: viewport.width < 850 });
    try {
      const page = await context.newPage();
      const sockets: string[] = [];
      page.on('websocket', (socket) => sockets.push(socket.url()));
      await page.goto(origin + '/games/kinetic/?lang=en');
      const modes = page.locator('.menu-mode');
      await modes.first().waitFor();
      assert.equal(await page.locator('[data-kinetic-startup]').count(), 0);
      assert.equal(await page.locator('h1').count(), 1, 'Only the active menu heading remains');
      assert.equal(await page.getByText('KINETIC', { exact: true }).count(), 1, 'No orphan startup wordmark');
      const heading = page.locator('#menu-heading');
      assert.equal(await heading.getAttribute('tabindex'), null);
      assert.equal(
        await heading.evaluate((node) => {
          (node as HTMLElement).focus();
          return node === document.activeElement;
        }),
        false,
        'The home wordmark cannot receive focus',
      );
      await heading.click();
      await page.keyboard.press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('data-menu-mode'), 'campaigns');
      assert.equal(await page.locator(':focus-visible').count(), 1, 'Keyboard focus remains visible');
      assert.deepEqual(
        await modes.evaluateAll((nodes) => nodes.map((node) => (node as HTMLElement).dataset.menuMode)),
        ['campaigns', 'workshop', 'workshop3d', 'lessons', 'challenges'],
      );
      assert.equal(await page.locator('[data-menu-mode="workshop"] [data-space-dimension]').textContent(), '2D');
      assert.equal(await page.locator('[data-menu-mode="workshop3d"] [data-space-dimension]').textContent(), '3D');
      assert.equal(await page.locator('canvas, #editor-layout').count(), 0);
      await accessibilitySmoke([page]);
      const sizes = await modes.evaluateAll((nodes) =>
        nodes.map((node) => ({ width: node.clientWidth, height: node.clientHeight })),
      );
      assert.ok(sizes.every(({ width, height }) => width >= 44 && height >= 44));
      if (viewport.width < 400) {
        const last = await modes.last().boundingBox();
        assert.ok(last && last.y + last.height <= viewport.height, 'All five fresh menu modes fit the phone');
      }
      await page.locator('[data-menu-mode="lessons"]').click();
      await page.locator('.starter-example-grid').waitFor();
      assert.equal(await page.locator(':focus').getAttribute('id'), 'menu-back');
      await accessibilitySmoke([page]);
      await checkMenuControls(page);
      await page.locator('[data-menu-mode=lessons]').click();
      await page.locator('#menu-back').waitFor();
      await page.goBack();
      await modes.first().waitFor();
      assert.equal(await page.locator(':focus').getAttribute('data-menu-mode'), 'lessons');
      await page.locator('[data-menu-mode="campaigns"]').click();
      const gravity = page.locator('[data-campaign-series="gravity"]');
      await gravity.waitFor();
      assert.equal(await page.locator('#campaign-list-title').getAttribute('tabindex'), null);
      assert.equal(await page.locator(':focus').getAttribute('id'), 'menu-back');
      await accessibilitySmoke([page]);
      await gravity.click();
      await page.locator('#campaign-back-to-list').waitFor();
      assert.equal(await page.locator(':focus').getAttribute('id'), 'campaign-back-to-list');
      await page.locator('#campaign-back-to-list').click();
      await gravity.waitFor();
      assert.equal(await page.locator(':focus').getAttribute('data-campaign-series'), 'gravity');
      await page.reload();
      await gravity.waitFor();
      assert.equal(await page.locator('h1:focus, h3:focus').count(), 0);
      assert.deepEqual(sockets, [], 'Browsing menus never opens a room socket');
    } finally {
      await context.close();
    }
  }
}
