import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { auditPaintAccessibility } from './paint-browser-quality-audit.mjs';

export async function verifySharedStatus(page) {
  const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const status = page.locator('.shared-project');
  await status.waitFor();
  assert.match(await status.locator('summary').innerText(), /Shared.*Offline/);
  await status.locator('summary').click();
  assert.match(await status.innerText(), /durable server save has not been confirmed/i);
  await auditPaintAccessibility(status, 'Shared project status');
  await page.setViewportSize({ width: 375, height: 667 });
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'Shared status has no mobile overflow',
  );
  assert.ok(
    await page.locator('.shared-project-panel').evaluate((panel) => {
      const bounds = panel.getBoundingClientRect();
      return bounds.left >= 0 && bounds.right <= innerWidth;
    }),
    'Shared status panel remains within the narrow viewport',
  );
  await page.keyboard.press('Escape');
  assert.equal(await status.evaluate((element) => element.open), false);
  assert.equal(await status.locator('summary').evaluate((element) => document.activeElement === element), true);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.locator('#fit').click();
}
