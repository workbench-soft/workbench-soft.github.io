import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startPaintServer } from './paint-browser-server.mjs';
import { authenticatedHarness } from './paint-browser-authenticated-harness.mjs';
import { verifyVersionedPaint } from './paint-browser-versioned.mjs';
import { verifyV3RetouchPersistence } from './paint-browser-v3-retouch-persistence.mjs';
import { verifyV3ServiceBrowser } from './paint-browser-v3-service-acceptance.mjs';
import { verifyV3ServiceEditing } from './paint-browser-v3-service-editing.mjs';
import { runAuthenticatedScenario } from './paint-browser-authenticated-scenario.mjs';

export async function verifyAuthenticatedPaint(browser, url) {
  const harness = await authenticatedHarness(browser, url);
  const { errors } = harness;
  let phase = 'startup';
  try {
    await runAuthenticatedScenario(harness, (value) => {
      phase = value;
    });
  } catch (error) {
    throw new Error('Authenticated Paint failed during ' + phase + (errors.length ? ': ' + errors.join('; ') : ''), {
      cause: error,
    });
  } finally {
    await harness.dispose();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
  const { chromium } = require('playwright');
  const { server, url } = await startPaintServer();
  const browser = await chromium.launch({ headless: true });
  try {
    await verifyAuthenticatedPaint(browser, url);
    await verifyVersionedPaint(browser, url);
    await verifyV3ServiceBrowser(browser, url);
    await verifyV3ServiceEditing(browser, url);
    await verifyV3RetouchPersistence(browser, url);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}
