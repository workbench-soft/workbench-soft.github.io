import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { startRunnerSite } from './runner-browser-server.mjs';
import { checkClipboardFailures } from './runner-browser-clipboard.mjs';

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
    await checkClipboardFailures(page);
    if (colorScheme === 'dark') {
      for (const lang of ['ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb']) {
        await page.goto(`${origin}/${lang}/runners/`);
        await page.addScriptTag({ path: axe });
        assert.equal(await page.locator('html').getAttribute('lang'), lang === 'zh' ? 'zh-Hans' : lang);
        assert.equal(await page.getByRole('heading', { level: 1 }).isVisible(), true);
        assert.match(await page.locator('.runner-eyebrow').first().innerText(), /Workbench Soft/i);
        assert.equal(await page.locator('[data-runner-copy]').count(), 2);
        await page.setViewportSize({ width: 360, height: 900 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        const cost = await page.evaluate(() => ({
          dcl: Math.round(performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd ?? 0),
          requests: performance.getEntriesByType('resource').length,
          scriptBytes: performance
            .getEntriesByType('resource')
            .filter((entry) => entry.name.endsWith('.js'))
            .reduce((sum, entry) => sum + entry.transferSize, 0),
        }));
        console.log(`${lang} runner page: DCL ${cost.dcl}ms, ${cost.requests} resources, ${cost.scriptBytes} JS bytes`);
        const violations = await page.evaluate(async () =>
          (
            await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag22aa'] } })
          ).violations.map(({ id }) => id),
        );
        assert.deepEqual(violations, [], `${lang} runner page accessibility`);
      }
    }
    assert.deepEqual(errors, [], 'No uncaught browser errors');
    await context.close();
  }
  console.log(
    'Runner page: keyboard, clipboard recovery, fail-closed status, mobile layout and WCAG 2.2 AA checks passed.',
  );
} finally {
  await browser.close();
  await new Promise((done) => server.close(done));
}
