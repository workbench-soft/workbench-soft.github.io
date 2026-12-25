import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { startOfflineProxy } from './paint-browser-offline.mjs';
import { startPaintServer } from './paint-browser-server.mjs';

assert.ok(process.env.PAINT_BROWSER_TOOLS && process.env.PAINT_SPOT_OUTPUT);
const require = createRequire(join(resolve(process.env.PAINT_BROWSER_TOOLS), 'package.json'));
export const sharp = require('sharp');
export const output = resolve(process.env.PAINT_SPOT_OUTPUT);
const { chromium } = require('playwright');

/** Opens one portrait in the editor and lets the page reach the local server only. */
export async function openPortrait(browser, url, name, { width, height }, buffer) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  await page.route('**/*', (route) =>
    new URL(route.request().url()).origin === new URL(url).origin && route.request().method() === 'GET'
      ? route.continue()
      : route.abort(),
  );
  await page.locator('#file').setInputFiles({ name: `${name}.png`, mimeType: 'image/png', buffer });
  await page.waitForFunction(
    ({ width, height }) => {
      const canvas = document.querySelector('#image');
      return canvas.width === width && canvas.height === height;
    },
    { width, height },
  );
  return { page, errors };
}

/** Runs each case in the network-blocked offline editor and saves the metrics. */
export async function runPortraits(cases, verify, file = 'metrics.json', afterwards) {
  process.env.PAINT_BROWSER_DIST = '1';
  await mkdir(output, { recursive: true });
  const { server, url } = await startPaintServer();
  let browser;
  let offline;
  try {
    offline = await startOfflineProxy(url);
    browser = await chromium.launch({ executablePath: process.env.PAINT_SPOT_CHROMIUM, proxy: offline.proxy });
    await offline.verify(browser);
    const results = [];
    for (const entry of cases) results.push(await verify(browser, url, entry));
    await afterwards?.(browser, url);
    const report = JSON.stringify({ browser: browser.version(), results }, null, 2) + '\n';
    await writeFile(join(output, file), report);
    console.log(report.trim());
  } finally {
    await browser?.close();
    offline?.close();
    await new Promise((done) => server.close(done));
  }
}
