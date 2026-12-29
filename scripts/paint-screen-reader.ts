import { createRequire } from 'node:module';
import { join } from 'node:path';
import { screenReader } from '../apps/games/scripts/kinetic-screen-reader-driver.ts';
import { startPaintServer } from './paint-browser-server.mjs';
import { verifyReaderJourney } from './paint-screen-reader-journey.ts';

const { GUIDEPUP_DIR, SCREEN_READER } = process.env;
if (!GUIDEPUP_DIR || !SCREEN_READER) throw new Error('Set GUIDEPUP_DIR and SCREEN_READER.');
const load = createRequire(join(GUIDEPUP_DIR, 'package.json'));
const { chromium } = load('playwright');
const { server, url } = await startPaintServer();
let browser;
let reader;
try {
  browser = await chromium.launch({ headless: false });
  const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1280, height: 900 } });
  await page.goto(url);
  await page.locator('#layerList[data-paint-react] .layer-select').first().waitFor();
  reader = await screenReader(SCREEN_READER, page);
  await verifyReaderJourney(page, reader, true);
  console.log(`${SCREEN_READER} passed the Paint keyboard and speech journey.`);
} finally {
  server.close();
  try {
    await reader?.stop();
  } finally {
    await browser?.close();
  }
}
