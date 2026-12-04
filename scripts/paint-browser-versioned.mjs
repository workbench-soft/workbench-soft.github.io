import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { startPaintServer } from './paint-browser-server.mjs';
import { versionedHarness } from './paint-browser-versioned-harness.mjs';
import { runVersionedScenario } from './paint-browser-versioned-scenario.mjs';
import { browserDiagnostics } from './paint-browser-diagnostics.mjs';

export async function verifyVersionedPaint(browser, url) {
  const harness = await versionedHarness(browser, url);
  const { errors, contexts } = harness;
  let phase = 'startup';
  try {
    await runVersionedScenario(harness, (value) => {
      phase = value;
    });
  } catch (error) {
    const diagnostics = await browserDiagnostics(contexts);
    throw new Error(
      `Versioned Paint failed during ${phase}: ${JSON.stringify(diagnostics)}${errors.length ? '; ' + errors.join('; ') : ''}`,
      { cause: error },
    );
  } finally {
    await harness.dispose();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json')),
    { chromium } = require('playwright');
  const { server, url } = await startPaintServer(),
    browser = await chromium.launch({ headless: true });
  try {
    await verifyVersionedPaint(browser, url);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}
