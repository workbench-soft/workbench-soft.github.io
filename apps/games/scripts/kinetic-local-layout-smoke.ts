import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { newLocalProject, openLocalProjects } from './kinetic-local-project-support.ts';
import { paint } from './kinetic-panel-smoke-support.ts';

export async function localLayoutSmoke(source: Page) {
  const context = await source
    .context()
    .browser()!
    .newContext({ viewport: { width: 1280, height: 800 } });
  try {
    const page = await context.newPage();
    const url = new URL(source.url());
    url.search = '?new=1';
    url.hash = '';
    await page.goto(url.href);
    await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    await newLocalProject(page, 'Long saved project '.repeat(4));
    for (const viewport of [
      { width: 1280, height: 800 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await paint(page);
      const panel = await openLocalProjects(page);
      await panel.locator('li').first().waitFor();
      const clipped = await panel.evaluate((root) => {
        const bounds = root.getBoundingClientRect();
        return [...root.querySelectorAll('button, input, select, svg')].flatMap((element) => {
          const rect = element.getBoundingClientRect();
          return rect.width && (rect.x < bounds.x - 1 || rect.right > bounds.right + 1)
            ? [{ text: element.textContent?.slice(0, 60), left: rect.x, right: rect.right, bounds: bounds.toJSON() }]
            : [];
        });
      });
      assert.deepEqual(clipped, [], 'Local project controls fit the inspector at ' + viewport.width + 'px');
      await panel.locator('li').first().getByRole('img').scrollIntoViewIfNeeded();
      if (process.env.KINETIC_SCREENSHOT_DIR)
        await page.screenshot({
          path: process.env.KINETIC_SCREENSHOT_DIR + '/w10-local-project-' + viewport.width + '.png',
        });
    }
  } finally {
    await context.close();
  }
}
