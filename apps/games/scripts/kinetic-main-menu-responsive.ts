import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { startupSmoke } from './kinetic-startup-smoke.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';

export async function responsiveMainMenu(browser: Browser, origin: string) {
  await startupSmoke(browser, origin);
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 320, height: 640 },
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
      assert.equal(await modes.count(), 4);
      assert.equal(await page.locator('canvas, #editor-layout').count(), 0);
      await accessibilitySmoke([page]);
      const sizes = await modes.evaluateAll((nodes) =>
        nodes.map((node) => ({ width: node.clientWidth, height: node.clientHeight })),
      );
      assert.ok(sizes.every(({ width, height }) => width >= 44 && height >= 44));
      if (viewport.width < 400) {
        const last = await modes.last().boundingBox();
        assert.ok(last && last.y + last.height <= viewport.height, 'All four fresh menu modes fit the phone');
      }
      await page.locator('[data-menu-mode="lessons"]').click();
      await page.locator('.starter-example-grid').waitFor();
      await accessibilitySmoke([page]);
      await page.goBack();
      await modes.first().waitFor();
      await page.locator('[data-menu-mode="campaigns"]').click();
      await page.locator('[data-campaign-series="gravity"]').waitFor();
      await accessibilitySmoke([page]);
      await page.reload();
      await page.locator('[data-campaign-series="gravity"]').waitFor();
      assert.deepEqual(sockets, [], 'Browsing menus never opens a room socket');
    } finally {
      await context.close();
    }
  }
}
