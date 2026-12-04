import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';

export async function verifySharedStatus(page) {
  const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const status = page.locator('.shared-project');
  await status.waitFor();
  assert.match(await status.locator('summary').innerText(), /Shared.*Offline/);
  await status.locator('summary').click();
  assert.match(await status.innerText(), /durable server save has not been confirmed/i);
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run(document.querySelector('.shared-project'), {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
    });
    return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
  });
  assert.deepEqual(violations, [], 'Shared status disclosure passes the targeted accessibility scan');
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
