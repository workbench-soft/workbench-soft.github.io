import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { verifyCombinedHistory } from './paint-browser-combined-history.mjs';
import { verifySelectionMask } from './paint-browser-selection-mask.mjs';
import { verifyFillAndEyedropper } from './paint-browser-fill.mjs';

const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const url = 'https://workbench-soft.com/paint/';
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const response = await page.goto(url);
  assert.ok(response?.ok(), 'production editor must respond successfully');
  await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
  await page.locator('#undo[data-paint-react]').waitFor();
  assert.equal(await page.locator('#image').count(), 1);
  assert.deepEqual(errors, [], 'production initialization has no uncaught errors');
  await page.close();
  // The fixtures generate synthetic local projects in disposable browser contexts.
  // They do not authenticate, upload artwork or call remote AI services.
  await verifyCombinedHistory(browser, url);
  await verifySelectionMask(browser, url);
  await verifyFillAndEyedropper(browser, url);
  console.log('Live production Paint: React initialization, raster/history, selection alpha and fill passed at ' + url);
} finally {
  await browser.close();
}
