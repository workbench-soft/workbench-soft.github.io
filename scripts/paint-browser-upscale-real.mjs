import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';
import { runRealUpscaleCase } from './paint-browser-upscale-real-case.mjs';
import { verifyRealUpscaleCache } from './paint-browser-upscale-real-cache.mjs';
import { measureRealUpscaleMemory } from './paint-browser-upscale-real-memory.mjs';

const model = process.env.PAINT_UPSCALE_MODEL;
assert.ok(['general', 'video', 'photo'].includes(model), 'Choose a real shipped model');
const directory = process.env.PAINT_UPSCALE_EVIDENCE;
await mkdir(directory, { recursive: true });
const photoBytes = await readFile(process.env.PAINT_UPSCALE_PHOTO);
const photo = 'data:image/png;base64,' + photoBytes.toString('base64');
const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const { server, url } = await startPaintServer();
let browser;
const errors = [];
const denied = [];
const workers = [];
const evidence = {
  model,
  photoSha256: createHash('sha256').update(photoBytes).digest('hex'),
  cases: [],
  denied,
  errors,
};
try {
  browser = await chromium.launch({ headless: true });
  evidence.browser = browser.version();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    serviceWorkers: 'block',
    acceptDownloads: true,
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('worker', (worker) => {
    if (worker.url().endsWith('/upscale-worker.js')) workers.push(worker.url());
  });
  await page.goto(url);
  await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
  evidence.cases.push(await runRealUpscaleCase(page, { model, scale: 2, photo, name: 'photo-2x', directory }));
  evidence.cache = await verifyRealUpscaleCache(page, model);
  await page.waitForFunction(() => document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'));
  const origin = new URL(url).origin;
  await context.route('**/*', (route) => {
    const request = new URL(route.request().url());
    if (request.origin === origin) return route.continue();
    denied.push(request.origin + request.pathname);
    return route.abort('internetdisconnected');
  });
  await page.reload();
  await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
  await page.waitForFunction(() => document.querySelector('#layerList').textContent.includes('photo-2x'));
  evidence.cases.push(await runRealUpscaleCase(page, { model, scale: 4, name: 'transparent-offline-4x', directory }));
  if (model === 'general') {
    for (const fixture of [
      { name: 'photo-tiled-offline-4x', width: 320, height: 240, cancel: true },
      { name: 'photo-editable-limit-offline-4x', width: 1000, height: 500, apply: true },
      { name: 'photo-export-limit-offline-4x', width: 1500, height: 1000, exportOnly: true },
    ]) {
      evidence.cases.push(
        await measureRealUpscaleMemory(browser, context, page, directory, fixture.name, () =>
          runRealUpscaleCase(page, { model, scale: 4, photo, directory, tiled: true, ...fixture }),
        ),
      );
    }
  }
  assert.ok(workers.length >= (model === 'general' ? 6 : 2), 'Every actual shipped worker started');
  assert.equal(
    denied.some((url) => /huggingface|cdn\.jsdelivr\.net.*onnxruntime/i.test(url)),
    false,
    'Restart must not attempt to download cached neural assets',
  );
  assert.deepEqual(errors, [], 'No uncaught browser errors');
  evidence.passed = true;
} finally {
  await browser?.close();
  server.close();
  await writeFile(join(directory, 'evidence.json'), JSON.stringify(evidence, null, 2) + '\n');
}
