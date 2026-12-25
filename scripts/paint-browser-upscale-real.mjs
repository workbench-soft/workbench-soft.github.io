import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';
import { runRealUpscaleCase } from './paint-browser-upscale-real-case.mjs';
import { verifyRealUpscaleCache } from './paint-browser-upscale-real-cache.mjs';
import { measureRealUpscaleMemory } from './paint-browser-upscale-real-memory.mjs';
import { loadUpscalePictures, runUpscalePictures } from './paint-browser-upscale-real-pictures.mjs';
import { loadUpscaleScan } from './paint-browser-upscale-real-scan.mjs';

const model = process.env.PAINT_UPSCALE_MODEL;
assert.ok(['general', 'video', 'photo'].includes(model), 'Choose a real shipped model');
const directory = process.env.PAINT_UPSCALE_EVIDENCE;
await mkdir(directory, { recursive: true });
const scan = await loadUpscaleScan();
const pictures = await loadUpscalePictures();
const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const { server, url } = await startPaintServer();
let browser;
const errors = [];
const denied = [];
const workers = [];
const evidence = {
  model,
  photoSha256: scan.sha256,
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
  evidence.cases.push(
    await runRealUpscaleCase(page, {
      model,
      scale: 2,
      photo: scan.small,
      name: 'photo-2x',
      directory,
    }),
  );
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
  evidence.pictures = await runUpscalePictures(page, { model, directory, pictures });
  if (model === 'general') {
    for (const fixture of scan.large) {
      evidence.cases.push(
        await measureRealUpscaleMemory(browser, context, page, directory, fixture.name, () =>
          runRealUpscaleCase(page, { model, scale: 4, directory, tiled: true, ...fixture }),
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
