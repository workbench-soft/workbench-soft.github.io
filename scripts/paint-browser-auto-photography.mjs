import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';
import { photographyFixtures } from './paint-browser-auto-photography-fixtures.mjs';
import { professionalPhotographyFixtures } from './paint-browser-auto-photography-professional.mjs';
import { verifyAutoPhotograph } from './paint-browser-auto-photography-case.mjs';

assert.ok(
  process.env.PAINT_BROWSER_TOOLS && process.env.PAINT_W07_OUTPUT,
  'Set PAINT_BROWSER_TOOLS and PAINT_W07_OUTPUT',
);
const require = createRequire(join(resolve(process.env.PAINT_BROWSER_TOOLS), 'package.json'));
const sharp = require('sharp');
const { chromium } = require('playwright');
const output = resolve(process.env.PAINT_W07_OUTPUT);
const professional = process.argv.includes('--professional');
const makeFixtures = professional ? professionalPhotographyFixtures : photographyFixtures;
await mkdir(output, { recursive: true });
const fixtures = await makeFixtures(sharp, output, process.env.PAINT_W07_ASSETS);
process.env.PAINT_BROWSER_DIST = '1';
const { server, url } = await startPaintServer();
const target = process.env.PAINT_W07_URL || url;
const origin = new URL(target).origin;
const results = [];
let browser;

function verifyCalibration(result) {
  assert.equal(result.newlyClippedHighChannels, 0, result.name + ' newly clipped highlights');
  assert.equal(result.newlyClippedLowChannels, 0, result.name + ' newly clipped shadows');
  const [beforeError, afterError] = result.meanErrorToReference;
  if (professional) {
    assert.ok(afterError < beforeError, result.name + ' restores tone toward its reference');
    if (result.name === '01-portrait') {
      const exposure = result.changes.find(([label]) => label === 'Exposure (EV) — Value')?.[1];
      assert.equal(exposure, '0.3', 'bounded exposure in the dark professional portrait');
    }
    return;
  }
  if (['02-portrait-dim', '03-landscape-underexposed', '10-dim-pet'].includes(result.name)) {
    assert.ok(afterError < beforeError * 0.75, result.name + ' restored tone toward its reference');
  } else assert.equal(result.changed, false, result.name + ' preserves the original treatment');
}
try {
  browser = await chromium.launch({ headless: true, executablePath: process.env.PAINT_W07_CHROMIUM });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    locale: 'en-US',
    acceptDownloads: true,
  });
  await page.route('**/*', (route) => {
    const request = route.request();
    return new URL(request.url()).origin === origin && request.method() === 'GET' ? route.continue() : route.abort();
  });
  await page.goto(target);
  await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
  const release = await page.evaluate(() => document.querySelector('meta[name="paint-release"]')?.content ?? null);
  for (const fixture of fixtures) {
    const result = await verifyAutoPhotograph(page, sharp, output, fixture);
    results.push(result);
    if (process.argv.includes('--verify')) verifyCalibration(result);
    console.log(fixture.name, result.changed ? 'changed' : 'no-op', result.meanErrorToReference);
  }
  const report = {
    sourceRevision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    browser: browser.version(),
    target: process.env.PAINT_W07_URL ? new URL(target).href : 'local compiled React editor',
    release,
    results,
  };
  await writeFile(join(output, 'metrics.json'), JSON.stringify(report, null, 2) + '\n');
} finally {
  await browser?.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
