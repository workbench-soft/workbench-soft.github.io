import assert from 'node:assert/strict';
import type { Browser } from 'playwright';
import { sandboxSpaceSmoke } from './kinetic-space-sandbox-smoke.ts';
import { connected } from './kinetic-smoke-helpers.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';

export async function mainMenuSmoke(browser: Browser, origin: string) {
  await sandboxSpaceSmoke(browser, origin);
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  try {
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(origin + '/games/kinetic/');
    await page.locator('[data-menu-mode="campaigns"]').waitFor();
    assert.equal(await page.locator('#editor-layout, #board').count(), 0, 'Main menu has no mounted editor');
    assert.equal(await page.locator('.menu-mode').count(), 5);
    assert.equal(await page.locator('.menu-continue').count(), 0);
    await page.locator('[data-menu-mode="workshop"]').click();
    await page.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
    await connected(page);
    await page.locator('#current-mission').waitFor();
    assert.equal(await page.locator('#level, #campaign-open, #mission-jump').count(), 0);
    await page.waitForFunction(() => document.getElementById('save-status')?.dataset.status === 'saved');
    assert.equal(await page.locator('#toggle-library').getAttribute('aria-expanded'), 'true');
    assert.equal(await page.locator('#toggle-inspector').getAttribute('aria-expanded'), 'false');
    await openPanel(page, 'inspector', false);
    assert.equal(await page.locator('#inspector-precision').getAttribute('open'), null);
    await page.locator('#kinetic-home').click();
    await page.waitForURL((url) => url.pathname.endsWith('/kinetic/') && !url.searchParams.has('room'));
    await page.locator('.menu-continue').waitFor();
    await page.locator('[data-menu-mode="campaigns"]').click();
    await page.locator('[data-campaign-series="gravity"]').click();
    await page.locator('[data-campaign-path-next]').click();
    await page.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
    await connected(page);
    await page.locator('#current-mission').waitFor();
    assert.equal(await page.locator('#free-workshop, #level, #campaign-open, #mission-jump').count(), 0);
    await page.setViewportSize({ width: 360, height: 640 });
    await page.locator('.studio-layout[data-layout="compact"]').waitFor();
    const bounds = await page.locator('#history-undo, #history-redo, #share').evaluateAll((nodes) =>
      nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        return { x: rect.x, right: rect.right, width: rect.width, height: rect.height };
      }),
    );
    assert.equal(bounds.length, 3);
    assert.ok(bounds.every(({ x, right, width, height }) => x >= 0 && right <= 360 && width >= 44 && height >= 44));
    assert.deepEqual(errors, []);
    console.log('KINETIC_MAIN_MENU isolated entry, focused workbench, home and campaign passed');
  } finally {
    await context.close();
  }
}
