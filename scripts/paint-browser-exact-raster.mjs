import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';
import { verifyCalculatedPixels } from './paint-browser-exact-calculated.mjs';
import { verifyExactHistory } from './paint-browser-exact-history.mjs';
import { verifyExactSave } from './paint-browser-exact-save.mjs';

const engine = process.argv[2] ?? 'chromium';
assert.ok(['chromium', 'firefox', 'webkit'].includes(engine), 'Choose chromium, firefox or webkit.');
const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { server, url } = await startPaintServer();
const browser = await require('playwright')[engine].launch();
try {
  await verifyExactHistory(browser, url);
  await verifyExactSave(browser, url);
  // The limits are measured in Chromium only. Firefox and WebKit round and blur in their own way.
  if (engine === 'chromium') await verifyCalculatedPixels(browser, url);
  console.log('Exact raster checks passed in ' + engine + ' ' + browser.version());
} finally {
  await browser.close();
  server.close();
}
