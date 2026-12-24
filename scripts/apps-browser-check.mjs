import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { startRunnerSite } from './runner-browser-server.mjs';
import { checkReflow } from './apps-browser-reflow.mjs';
import { browseApps, discoverApps } from './apps-browser-states.mjs';

const require = createRequire(resolve(process.env.UX_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const axeSource = require.resolve('axe-core/axe.min.js');
const locales = ['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'];
const samples = [
  ...locales.map((lang) => ({ lang, width: 1280, theme: 'light' })),
  ...['en', 'de', 'fr', 'ja'].map((lang) => ({ lang, width: 360, theme: 'dark' })),
  { lang: 'en', width: 1280, theme: 'dark' },
];
const { server, origin } = await startRunnerSite();
const report = [];
let browser;
try {
  await mkdir('artifacts', { recursive: true });
  browser = await chromium.launch();
  for (const sample of samples) {
    const page = await browser.newPage({
      viewport: { width: sample.width, height: 900 },
      colorScheme: sample.theme,
      reducedMotion: 'reduce',
    });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const start = performance.now();
    await browseApps(page, origin, sample, axeSource);
    if (sample.lang === 'en') await discoverApps(page, origin, sample.width);
    assert.deepEqual(errors, [], 'No client runtime failures');
    report.push({ ...sample, passed: true, elapsedMs: Math.round(performance.now() - start) });
    await page.close();
  }
  const reflow = await checkReflow(browser, origin);
  console.log(JSON.stringify({ passed: samples.length, reflow, report }));
} finally {
  await writeFile('artifacts/apps-browser.json', JSON.stringify(report, null, 2));
  await browser?.close();
  await new Promise((done) => server.close(done));
}
