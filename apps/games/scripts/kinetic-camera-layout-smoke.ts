import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Page } from 'playwright';

export async function cameraLayoutSmoke(page: Page) {
  const sizes = [
    [360, 640],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1280, 800],
    [1920, 1080],
  ];
  const directory = process.env.KINETIC_SCREENSHOT_DIR;
  if (directory) await mkdir(directory, { recursive: true });
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const more = page.getByRole('combobox', { name: 'More view controls' });
    await more.scrollIntoViewIfNeeded();
    await more.focus();
    assert.equal(await more.evaluate((node) => node === document.activeElement), true);
    const rect = await more.boundingBox();
    assert.ok(rect && rect.x >= 0 && rect.x + rect.width <= width + 1, `View control visible at ${width}×${height}`);
    assert.ok(rect.y >= 0 && rect.y + rect.height <= height + 1, `View control reachable at ${width}×${height}`);
    const layout = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      boxes: ['body', 'header', 'main', 'footer', '.mission', '#mission-selector', '#view-tools'].map((selector) => {
        const node = document.querySelector(selector)!;
        const bounds = node.getBoundingClientRect();
        return { selector, left: bounds.left, right: bounds.right, width: bounds.width };
      }),
    }));
    assert.ok(
      layout.width <= width + 1,
      `No horizontal page overflow at ${width}×${height}: ${JSON.stringify(layout)}`,
    );
    await more.selectOption('reset-view');
    if (directory && (width === 390 || width === 1280))
      await page.screenshot({ path: join(directory, `w07-camera-${width}x${height}.png`) });
  }
}
