import assert from 'node:assert/strict';
import type { Browser } from 'playwright';

export async function startupSmoke(browser: Browser, origin: string) {
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 320, height: 640 },
  ]) {
    const reducedMotion = viewport.width === 320 ? 'reduce' : 'no-preference';
    const context = await browser.newContext({ viewport, javaScriptEnabled: false, reducedMotion });
    try {
      const page = await context.newPage();
      for (const route of ['/kinetic/', '/kinetic-menu/', '/kinetic/?new=1']) {
        await page.goto(origin + '/games' + route);
        const content = page.locator('.kinetic-startup-content');
        const bounds = await content.boundingBox();
        assert.ok(bounds, 'Static startup screen is visible before JS');
        assert.ok(Math.abs(bounds.x + bounds.width / 2 - viewport.width / 2) < 2);
        assert.ok(Math.abs(bounds.y + bounds.height / 2 - viewport.height / 2) < 2);
        assert.ok(bounds.x >= 16 && bounds.x + bounds.width <= viewport.width - 16);
        assert.equal(await page.getByRole('status').textContent(), 'Starting Kinetic…');
        assert.equal(await page.locator('[data-startup-retry]').isVisible(), false);
        const animations = await page.locator('.startup-gear').evaluateAll((gears) =>
          gears.map((gear) => {
            const style = getComputedStyle(gear);
            return [style.animationName, style.animationDuration, style.animationIterationCount];
          }),
        );
        assert.deepEqual(
          animations,
          reducedMotion === 'reduce'
            ? [
                ['none', '0s', '1'],
                ['none', '0s', '1'],
              ]
            : [
                ['kinetic-startup-drive', '4.8s', 'infinite'],
                ['kinetic-startup-driven', '3.6s', 'infinite'],
              ],
        );
      }
    } finally {
      await context.close();
    }
  }
}
