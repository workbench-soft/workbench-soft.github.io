import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { verifyPhotoDropZone } from './paint-browser-drop-zone.mjs';
import { verifyLargePhoto } from './paint-browser-large-photo.mjs';
import { verifyLargePortraitPhoto } from './paint-browser-large-photo-portrait.mjs';
import { observePaintNavigation, paintEngineDigest } from './paint-release-navigation.mjs';

const release = process.env.PAINT_EXPECTED_RELEASE;
assert.match(release ?? '', /^[a-f0-9]{40}$/, 'A published Pages source SHA is required');
const url = 'https://workbench-soft.com/paint/';
const expected = paintEngineDigest(await readFile(new URL('../public/paint/editor-engine.js', import.meta.url)));
const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const browser = await chromium.launch({ headless: true });
const observed = {
  async newPage(options) {
    const page = await browser.newPage({ ...options, serviceWorkers: 'block' });
    // All scenarios are entirely local. Do not send writes to any live service.
    await page.route('**/*', (route) =>
      ['GET', 'HEAD'].includes(route.request().method()) ? route.continue() : route.abort(),
    );
    return observePaintNavigation(page, url, release, expected);
  },
};
try {
  await verifyPhotoDropZone(observed, url);
  await verifyLargePhoto(observed, url);
  await verifyLargePortraitPhoto(observed, url);
  console.log(JSON.stringify({ release, engineSha256: expected, chromium: browser.version() }));
  console.log('Production drop cue, D850-size JPEG import, editing, recovery, export and responsive loading passed');
} finally {
  await browser.close();
}
