import assert from 'node:assert/strict';

export async function auditAppPage(page, axeSource, label) {
  await page.addScriptTag({ path: axeSource });
  const violations = await page.evaluate(
    async () =>
      (
        await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
        })
      ).violations,
  );
  assert.deepEqual(violations, [], `${label}: WCAG violations`);
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    true,
    `${label}: horizontal overflow`,
  );
}

export async function browseApps(page, origin, sample, axeSource) {
  const prefix = sample.lang === 'en' ? '/' : `/${sample.lang}/`;
  const response = await page.goto(`${origin}${prefix}apps/`);
  assert.equal(response.status(), 200);
  const tag = sample.lang === 'zh' ? 'zh-Hans' : sample.lang;
  assert.equal(await page.locator('html').getAttribute('lang'), tag);
  // The directory and app detail use native links/details without a hydration runtime.
  assert.equal(await page.locator('script[src]').count(), 0);
  await auditAppPage(page, axeSource, `${prefix}apps/`);
  const language = page.locator('.app-language summary');
  await language.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.app-language').getAttribute('open'), '');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('.app-language a:focus').count(), 1);
  await language.press('Enter');
  const app = page.locator(`a.app[href="${prefix}apps/consdr/"]`);
  await app.focus();
  assert.equal(await app.evaluate((element) => getComputedStyle(element).outlineStyle !== 'none'), true);
  await page.keyboard.press('Enter');
  await page.waitForURL(`${origin}${prefix}apps/consdr/`);
  await page.locator('main h1').waitFor();
  assert.equal((await page.locator('.install a.install-link').count()) > 0, true);
  await auditAppPage(page, axeSource, `${prefix}apps/consdr/`);
  if (sample.width === 360) {
    await page.screenshot({ path: `artifacts/apps-${sample.lang}-${sample.theme}.png`, fullPage: true });
  }
}

export async function discoverApps(page, origin, width) {
  await page.goto(origin + '/');
  const mobile = page.locator('.nav .sections summary');
  if (width === 360) {
    await mobile.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.nav .sections').getAttribute('open'), null);
    assert.equal(await mobile.evaluate((element) => element === document.activeElement), true);
    await page.keyboard.press('Enter');
  }
  const link = page.locator(`.nav ${width === 360 ? '.sections' : '.links'} a[href="/apps/"]`);
  await link.focus();
  await page.keyboard.press('Enter');
  await page.waitForURL(origin + '/apps/');
}
