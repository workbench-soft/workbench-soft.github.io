import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import {
  loadGeminiFixture,
  selectGeminiFixture,
  openGeminiFixture,
  readGeminiPixels,
} from './paint-browser-gemini-real-fixture.mjs';
import { measureGeminiRepair } from './paint-browser-gemini-real-metrics.mjs';
import { resourceArtwork } from './paint-browser-upscale-resources-support.mjs';

assert.equal(process.env.PAINT_REAL_GEMINI, '1', 'Explicitly authorize two synthetic private Gemini requests.');
const url = 'http://127.0.0.1:47825/paint/';
const endpoint = new URL('ai/inpaint', url).href;
const directory = process.env.PAINT_GEMINI_EVIDENCE;
assert.ok(directory, 'Set PAINT_GEMINI_EVIDENCE to a local evidence directory.');
const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const evidence = { passed: false, requests: 0, pageErrors: 0 };
const timeout = 180000;
const isInpaint = (request) => request.url() === endpoint && request.method() === 'POST';
let browser;
await mkdir(directory, { recursive: true });
try {
  browser = await chromium.launch({ headless: true });
  evidence.browser = browser.version();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await context.route('**/*', (route) =>
    new URL(route.request().url()).origin === new URL(url).origin ? route.continue() : route.abort(),
  );
  const page = await context.newPage();
  page.on('pageerror', () => evidence.pageErrors++);
  page.on('request', (request) => {
    if (isInpaint(request)) evidence.requests++;
  });
  await page.goto(url);
  await page.locator('#layerList .layer-row').first().waitFor();
  evidence.release = await page.locator('meta[name="paint-release"]').getAttribute('content');
  const reference = await loadGeminiFixture(page);
  const before = await resourceArtwork(page);
  const original = await readGeminiPixels(page);
  await selectGeminiFixture(page);
  const prompt = 'Restore the selected area to the surrounding uniform blue; remove the magenta square.';
  await openGeminiFixture(page, prompt + ' First attempt.');
  assert.equal(evidence.requests, 0, 'Nothing is sent before Generate.');
  const generate = page.locator('#aiGenerate');
  await Promise.all([page.waitForRequest(isInpaint, { timeout }), generate.press('Enter')]);
  await page.locator('#aiCancel').click();
  await page.locator('#aiDialog').waitFor({ state: 'hidden' });
  assert.deepEqual(await resourceArtwork(page), before, 'Cancel leaves the project and history unchanged.');
  evidence.cancelled = true;
  const mask = await selectGeminiFixture(page);
  await openGeminiFixture(page, prompt);
  const start = performance.now();
  const [response] = await Promise.all([
    page.waitForResponse((reply) => isInpaint(reply.request()) && reply.request().postDataJSON().prompt === prompt, {
      timeout,
    }),
    generate.press('Enter'),
  ]);
  evidence.httpStatus = response.status();
  assert.ok(response.ok(), 'Authorized provider request must succeed.');
  const preview = page.locator('#aiPreview');
  await preview.getByRole('img', { name: 'After', exact: true }).waitFor({ timeout });
  await preview.getByRole('img', { name: 'Before', exact: true }).waitFor();
  evidence.previewMs = performance.now() - start;
  assert.deepEqual(await resourceArtwork(page), before, 'Preview does not commit.');
  assert.equal(await generate.textContent(), 'Apply');
  await generate.press('Enter');
  await page.locator('#aiDialog').waitFor({ state: 'hidden' });
  const applied = await resourceArtwork(page);
  evidence.metrics = measureGeminiRepair(original, await readGeminiPixels(page), mask, reference);
  await writeFile(join(directory, 'before.png'), Buffer.from(before.png.split(',')[1], 'base64'));
  await writeFile(join(directory, 'after.png'), Buffer.from(applied.png.split(',')[1], 'base64'));
  assert.equal(evidence.metrics.outsideChanged, 0, 'No exterior RGBA changes.');
  assert.ok(evidence.metrics.defectAfterMae < evidence.metrics.defectBeforeMae, 'Defect error must improve.');
  assert.ok(
    evidence.metrics.selectedAfterMae < evidence.metrics.selectedBeforeMae,
    'Selected area error must improve.',
  );
  await page.locator('#undo').click();
  assert.equal((await resourceArtwork(page)).png, before.png, 'Exact Undo.');
  await page.locator('#redo').click();
  assert.equal((await resourceArtwork(page)).png, applied.png, 'Exact Redo.');
  assert.equal(evidence.requests, 2, 'Only the two explicit requests.');
  assert.equal(evidence.pageErrors, 0, 'No uncaught browser errors.');
  evidence.passed = true;
} finally {
  await browser?.close();
  await writeFile(join(directory, 'evidence.json'), JSON.stringify(evidence, null, 2) + '\n');
}
