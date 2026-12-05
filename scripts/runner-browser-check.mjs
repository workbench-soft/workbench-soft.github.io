import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { startRunnerSite } from './runner-browser-server.mjs';

const require = createRequire(resolve(process.env.RUNNER_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const axe = require.resolve('axe-core/axe.min.js');
const output = process.env.RUNNER_SCREENSHOTS ?? '/tmp/runner-screenshots';
await mkdir(output, { recursive: true });
const { server, origin } = await startRunnerSite();
const browser = await chromium.launch({ headless: true });
try {
  for (const colorScheme of ['dark', 'light']) {
    const context = await browser.newContext({ colorScheme, permissions: ['clipboard-read', 'clipboard-write'] });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    let readiness = false;
    await page.route('https://runners.workbench-soft.com/health', (route) =>
      readiness === null ? route.abort() : route.fulfill({ json: { ready: readiness } }),
    );
    await page.goto(origin + '/runners/');
    await page.locator('#enrollment-panel[data-state="pending"]').waitFor();
    const refresh = page.getByRole('button', { name: 'Check again' });
    readiness = 'true';
    await refresh.click();
    await page.locator('#enrollment-panel[data-state="pending"][aria-busy]').waitFor({ state: 'detached' });
    assert.match(await page.locator('#enrollment-status').innerText(), /Owner setup is pending/);
    readiness = true;
    await refresh.click();
    await page.locator('#enrollment-panel[data-state="ready"]').waitFor();
    for (const id of ['mac', 'windows']) {
      const button = page.locator(`[data-runner-copy="${id}"]`);
      await button.focus();
      await page.keyboard.press('Enter');
      await page.locator(`#${id}-status`).filter({ hasText: 'Copied.' }).waitFor();
      assert.equal(
        await page.evaluate(() => navigator.clipboard.readText()),
        await page.locator(`#${id}-command`).innerText(),
      );
    }
    readiness = null;
    await refresh.click();
    await page.locator('#enrollment-panel[data-state="unavailable"]').waitFor();
    await page.addScriptTag({ path: axe });
    for (const width of [360, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      const violations = await page.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
          })
        ).violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
      );
      assert.deepEqual(violations, [], `${colorScheme} ${width}px accessibility`);
      await page.screenshot({ path: `${output}/runners-${colorScheme}-${width}.png`, fullPage: true });
    }
    await page.evaluate(() => {
      navigator.clipboard.writeText = async () => {
        throw new Error('denied');
      };
    });
    await page.locator('[data-runner-copy="mac"]').click();
    await page.locator('#mac-status').filter({ hasText: 'Clipboard unavailable' }).waitFor();
    assert.equal(await page.evaluate(() => getSelection().toString()), await page.locator('#mac-command').innerText());
    assert.deepEqual(errors, [], 'No uncaught browser errors');
    await context.close();
  }
  console.log('Runner page: keyboard, clipboard, fail-closed status, mobile layout and WCAG 2.2 AA checks passed.');
} finally {
  await browser.close();
  await new Promise((done) => server.close(done));
}
