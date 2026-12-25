import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { startPaintServer } from './paint-browser-server.mjs';
import { sampleSoakMemory } from './paint-browser-soak-memory.mjs';
import { verifyExactExport } from './paint-browser-soak-photo-export.mjs';
import { verifyExactHistory, verifyRecovered, waitForAutosave } from './paint-browser-soak-photo-history.mjs';
import { loadRetouchTools, retouchRound } from './paint-browser-soak-photo-round.mjs';
import { digest, openPhoto, size } from './paint-browser-soak-photo-source.mjs';
import { checkPhotoSession } from './paint-browser-soak-photo-limits.mjs';
import { summarizeSession } from './paint-browser-soak-photo-summary.mjs';
import { createSoakReport } from './paint-browser-soak-report.mjs';
import { hookFrames, observeRetouchStrokes } from './paint-browser-soak-retouch-observer.mjs';

// M06: one page retouches a real 8 MP portrait for many rounds without a reload.
assert.equal(process.env.PAINT_BROWSER_DIST, '1', 'run against the actual compiled editor');
const rounds = Number(process.env.PAINT_PHOTO_ROUNDS || 40);
const { chromium } = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'))('playwright');
const { server, url } = await startPaintServer();
const report = { ...createSoakReport(), size, rounds: [] };
let browser;
try {
  browser = await chromium.launch();
  report.browser = browser.version();
  console.log(JSON.stringify({ browser: report.browser, ...report.environment }));
  const { page, errors } = await bootstrapPaintPage(browser, url);
  await page.addInitScript(hookFrames);
  await page.reload();
  await page.locator('#layerList .layer-row').first().waitFor();
  await openPhoto(page);
  await loadRetouchTools(page);
  await page.evaluate(observeRetouchStrokes);
  const session = await page.context().newCDPSession(page);
  const browserSession = await browser.newBrowserCDPSession();
  const states = [await digest(page)];
  const onEdit = async (tool) => {
    states.push(await digest(page));
    assert.notEqual(states.at(-1), states.at(-2), tool + ' changes the photo');
  };
  const start = performance.now();
  let edited;
  for (let round = 0; round < rounds; round++) {
    const result = await retouchRound(page, round, onEdit);
    edited = await verifyExactHistory(page, states, 'Round ' + (round + 1));
    const memory = await sampleSoakMemory(session, browserSession);
    report.rounds.push({ ...result, memory });
    const { pssBytes, heap } = memory;
    console.log(JSON.stringify({ round: round + 1, edits: states.length - 1, pssBytes, heapBytes: heap.usedSize }));
  }
  report.sessionMs = performance.now() - start;
  report.edits = states.length - 1;
  await waitForAutosave(page, edited);
  report.export = await verifyExactExport(page, states.at(-1));
  report.reopenMs = await verifyRecovered(page, states);
  assert.deepEqual(errors, []);
  report.summary = summarizeSession(report);
  console.log(JSON.stringify({ photoSession: report.summary }, null, 1));
  const { measured, misses } = checkPhotoSession(report.summary);
  console.log(JSON.stringify({ photoSessionLimits: measured }));
  assert.deepEqual(misses, [], 'the session stays inside its limits');
  report.passed = true;
} finally {
  await browser?.close();
  server.close();
  if (process.env.PAINT_SOAK_OUTPUT) await writeFile(process.env.PAINT_SOAK_OUTPUT, JSON.stringify(report) + '\n');
}
