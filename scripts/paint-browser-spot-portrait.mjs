import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { drag } from './paint-browser-move.mjs';
import { loadPhotographyAsset } from './paint-browser-auto-photography-fixtures.mjs';
import {
  compareSpotPortrait,
  prepareSpotPortrait,
  writeSpotPortraitCrops,
} from './paint-browser-spot-portrait-metrics.mjs';
import { startPaintServer } from './paint-browser-server.mjs';
import { startOfflineProxy } from './paint-browser-offline.mjs';

assert.ok(process.env.PAINT_BROWSER_TOOLS && process.env.PAINT_SPOT_ASSETS && process.env.PAINT_SPOT_OUTPUT);
const require = createRequire(join(resolve(process.env.PAINT_BROWSER_TOOLS), 'package.json'));
const sharp = require('sharp');
const { chromium } = require('playwright');
const output = resolve(process.env.PAINT_SPOT_OUTPUT);
const cases = [
  { source: 'astronaut.png', name: 'collins', point: { x: 194, y: 126 } },
  { source: 'jemison.jpg', name: 'jemison', point: { x: 258, y: 134 } },
  { source: 'jemison.jpg', name: 'jemison-shadow', point: { x: 218, y: 133 }, stress: true },
];

async function verifyPortrait(browser, url, entry) {
  const { name, source, point } = entry;
  const fixture = await prepareSpotPortrait(
    sharp,
    await loadPhotographyAsset(source, process.env.PAINT_SPOT_ASSETS),
    point,
  );
  const { page, errors } = await bootstrapPaintPage(browser, url);
  try {
    await page.route('**/*', (route) =>
      new URL(route.request().url()).origin === new URL(url).origin && route.request().method() === 'GET'
        ? route.continue()
        : route.abort(),
    );
    await page.locator('#file').setInputFiles({ name: `${name}.png`, mimeType: 'image/png', buffer: fixture.input });
    await page.waitForFunction(
      ({ w, h }) => {
        const canvas = document.querySelector('#image');
        return canvas.width === w && canvas.height === h;
      },
      { w: fixture.width, h: fixture.height },
    );
    await page.locator('[data-tool="spotHealing"]').click();
    await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor();
    await page.locator('#size').fill('16');
    await page.locator('#feather').fill('50');
    await page.locator('#strength').fill('100');
    const before = await digest(page);
    await drag(page, point, point);
    const after = await digest(page);
    const png = Buffer.from(
      await page.locator('#image').evaluate((canvas) => canvas.toDataURL().split(',')[1]),
      'base64',
    );
    const result = compareSpotPortrait(fixture, await sharp(png).ensureAlpha().raw().toBuffer(), point);
    const errorLimit = entry.stress ? 0.4 : 1 / 3;
    assert.ok(
      result.afterMae <= result.beforeMae * errorLimit && result.surroundingMae <= 6,
      `${name}: ${JSON.stringify(result)}`,
    );
    await page.locator('#undo').click();
    assert.equal(await digest(page), before);
    await page.locator('#redo').click();
    assert.equal(await digest(page), after);
    assert.deepEqual(errors, []);
    await writeSpotPortraitCrops(sharp, output, name, point, fixture, png);
    return { name, source, point, remainingErrorLimit: errorLimit, ...result };
  } finally {
    await page.close();
  }
}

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
  for (const entry of cases) results.push(await verifyPortrait(browser, url, entry));
  const report = JSON.stringify({ browser: browser.version(), results }, null, 2) + '\n';
  await writeFile(join(output, 'metrics.json'), report);
  console.log(report.trim());
} finally {
  await browser?.close();
  offline?.close();
  await new Promise((done) => server.close(done));
}
