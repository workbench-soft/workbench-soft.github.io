import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';
import { verifyCombinedHistory } from './paint-browser-combined-history.mjs';
import { verifySelectionMask } from './paint-browser-selection-mask.mjs';
import { verifyFillAndEyedropper } from './paint-browser-fill.mjs';
import { verifyMoveTool } from './paint-browser-move.mjs';
import { verifyRecoveryIdentity } from './paint-browser-recovery-identity.mjs';
import { verifyPaintServiceRelease } from './paint-release-service.mjs';

const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const engines = require('playwright');
const engine = process.env.PAINT_BROWSER_ENGINE || 'chromium';
assert.ok(['chromium', 'firefox', 'webkit'].includes(engine), 'supported browser engine');
const release = process.env.PAINT_EXPECTED_RELEASE;
const service = process.env.PAINT_EXPECTED_SERVICE_RELEASE;
assert.match(release ?? '', /^[a-f0-9]{40}$/, 'the expected Pages source SHA is required');
const enginePath = process.env.PAINT_RELEASE_ENGINE || new URL('../public/paint/editor-engine.js', import.meta.url);
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const expected = hash(await readFile(enginePath));
const candidate = process.env.PAINT_BROWSER_DIST === '1' ? await startPaintServer() : null;
const url = candidate?.url || 'https://workbench-soft.com/paint/';
const browser = await engines[engine].launch({ headless: true });
const errors = [];
const observedBrowser = {
  async newPage(options) {
    const page = await browser.newPage(options);
    page.on('pageerror', (error) => errors.push(error.message));
    return page;
  },
};

async function verifyPublishedEngine() {
  const page = await observedBrowser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    const [asset, response] = await Promise.all([
      page.waitForResponse((entry) => new URL(entry.url()).pathname === '/paint/editor-engine.js'),
      page.goto(url),
    ]);
    assert.ok(response?.ok(), 'production editor responds successfully');
    assert.ok(asset.ok(), 'production engine loads successfully');
    const shellRelease = await page.locator('meta[name="paint-release"]').getAttribute('content', { timeout: 5000 });
    assert.equal(shellRelease, release, 'published React shell matches the deployed revision');
    const digest = hash(await asset.body());
    assert.equal(digest, expected, 'published engine matches the deployed revision');
    await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
    await page.locator('#undo[data-paint-react]').waitFor();
    assert.equal(await page.locator('#image').count(), 1);
    return digest;
  } finally {
    await page.close();
  }
}

try {
  await verifyPaintServiceRelease(service);
  const before = await verifyPublishedEngine();
  const failures = [];
  for (const check of [
    verifyCombinedHistory,
    verifySelectionMask,
    verifyFillAndEyedropper,
    verifyMoveTool,
    verifyRecoveryIdentity,
  ]) {
    try {
      await check(observedBrowser, url);
    } catch (error) {
      console.error(check.name, error);
      failures.push(check.name + ': ' + error.message);
    }
  }
  assert.deepEqual(failures, [], 'All independent production scenarios must pass');
  const after = await verifyPublishedEngine();
  assert.equal(after, before, 'published engine changed during the smoke run');
  const serviceRelease = await verifyPaintServiceRelease(service);
  assert.deepEqual(errors, [], 'no uncaught errors across any smoke context');
  console.log(JSON.stringify({ engine, version: browser.version(), release, engineSha256: after, serviceRelease }));
  console.log('Production React, raster/history, masks, fill, project roundtrip and reload recovery passed');
} finally {
  await browser.close();
  candidate?.server.close();
}
