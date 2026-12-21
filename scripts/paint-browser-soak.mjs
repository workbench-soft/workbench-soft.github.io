import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { cpus, totalmem, platform, release } from 'node:os';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';
import { startOfflineProxy } from './paint-browser-offline.mjs';
import {
  exerciseSoakBatch,
  openSoakDocument,
  rows,
  verifySoakReloadAndExport,
} from './paint-browser-soak-document.mjs';
import { waitForSoakCheckpoint } from './paint-browser-soak-checkpoint.mjs';
import { verifyCancelledExports } from './paint-browser-soak-cancelled-export.mjs';
import { verifyLayeredTransforms } from './paint-browser-soak-transforms.mjs';
import { verifyAffineEndurance } from './paint-browser-soak-affine.mjs';
import { verifyRepairEndurance } from './paint-browser-soak-repair.mjs';
import { verifyRepairCorpus } from './paint-browser-soak-repair-corpus.mjs';
import { verifyRealFullScopeUI } from './paint-browser-full-scope-real-ui.mjs';
import { verifyFullSizeCorrectionApply } from './paint-browser-soak-correction-apply.mjs';
import { verifyRetouchEndurance } from './paint-browser-soak-retouch.mjs';
import { sampleSoakMemory } from './paint-browser-soak-memory.mjs';
assert.equal(process.env.PAINT_BROWSER_DIST, '1', 'run against the actual compiled editor');
const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const { server, url } = await startPaintServer();
let browser;
let offline;
const report = {
  revision: process.env.GITHUB_SHA || null,
  environment: {
    cpu: cpus()[0]?.model,
    logicalCpus: cpus().length,
    memory: totalmem(),
    platform: platform(),
    kernel: release(),
  },
  batches: [],
  errors: [],
  passed: false,
};
const persist = () => writeFile(process.env.PAINT_SOAK_OUTPUT, JSON.stringify(report, null, 2) + '\n');
try {
  offline = await startOfflineProxy(url);
  browser = await chromium.launch({ headless: true, proxy: offline.proxy });
  await offline.verify(browser);
  report.browser = browser.version();
  report.fullResolutionScopes = await verifyRealFullScopeUI(browser, url, undefined, { width: 4000, height: 2000 });
  report.fullSizeCorrectionApply = await verifyFullSizeCorrectionApply(browser, url);
  Object.assign(report, await verifyRetouchEndurance(browser, url));
  await persist();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    acceptDownloads: true,
    serviceWorkers: 'block',
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => report.errors.push(error.message));
  await page.goto(url);
  await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
  await page.waitForFunction(
    () => !document.querySelector('#recoveryStatus').textContent.includes('Checking browser storage'),
  );
  await openSoakDocument(page);
  const session = await context.newCDPSession(page);
  const browserSession = await browser.newBrowserCDPSession();
  let previous = 0;
  for (let offset = 0; offset < rows.length; offset += 8) {
    const batch = rows.slice(offset, offset + 8);
    const timings = await exerciseSoakBatch(page, batch);
    const checkpoint = await waitForSoakCheckpoint(page, previous, batch.at(-1));
    previous = checkpoint.updated;
    const memory = await sampleSoakMemory(session, browserSession);
    report.batches.push({ strokes: offset + batch.length, timings, checkpoint, memory });
    console.log(JSON.stringify(report.batches.at(-1)));
    await persist();
  }
  report.export = await verifySoakReloadAndExport(page, () => sampleSoakMemory(session, browserSession));
  report.afterReload = await sampleSoakMemory(session, browserSession);
  report.cancelledExports = await verifyCancelledExports(page);
  console.log(JSON.stringify({ cancelledExports: report.cancelledExports }));
  await session.detach();
  await browserSession.detach();
  await context.close();
  await verifyLayeredTransforms(browser, url, report, persist);
  await verifyAffineEndurance(browser, url, report, persist);
  await verifyRepairEndurance(browser, url, report, persist);
  await verifyRepairCorpus(browser, url, report, persist);
  assert.deepEqual(report.errors, [], 'no uncaught application errors during the endurance session');
  report.passed = true;
} finally {
  try {
    await browser?.close();
  } finally {
    offline?.close();
    server.close();
    await persist();
  }
}
