import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { verifyForcedColors } from './paint-browser-a11y-forced-colors.mjs';
import { startPaintServer } from './paint-browser-server.mjs';

const { PAINT_BROWSER_TOOLS, PAINT_CONTRAST_SCREENSHOT } = process.env;
assert.equal(process.platform, 'win32', 'The native contrast check runs on Windows');
assert.ok(PAINT_BROWSER_TOOLS && process.env.PAINT_BROWSER_DIST === '1', 'Build Paint and provide Playwright');
const { chromium } = createRequire(join(PAINT_BROWSER_TOOLS, 'package.json'))('playwright');
const { server, url } = await startPaintServer();
let browser;
try {
  browser = await chromium.launch({ channel: 'msedge', headless: false });
  await verifyForcedColors(browser, url, { native: true, screenshot: PAINT_CONTRAST_SCREENSHOT });
  console.log(`Edge ${browser.version()} passes with the Windows contrast theme.`);
} finally {
  server.close();
  await browser?.close();
}
