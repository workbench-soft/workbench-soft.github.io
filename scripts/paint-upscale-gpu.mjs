import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { startPaintServer } from './paint-browser-server.mjs';
import { runRealUpscaleCase } from './paint-browser-upscale-real-case.mjs';
import { loadUpscaleScan } from './paint-browser-upscale-real-scan.mjs';

// Measures the shipped upscale models on the graphics card of this PC, in the installed Chrome.
const run = promisify(execFile);
const directory = process.env.PAINT_UPSCALE_EVIDENCE;
const channel = process.env.PAINT_UPSCALE_CHANNEL ?? 'chrome';
// On a laptop with 2 cards Chrome takes the built-in one, unless Windows or this flag says otherwise.
const args = process.env.PAINT_UPSCALE_FAST_CARD === '1' ? ['--force_high_performance_gpu'] : [];
const sizes = [
  { width: 320, height: 240, scale: 4 },
  { width: 640, height: 480, scale: 4 },
  { width: 1024, height: 768, scale: 4 },
];

async function videoMemory() {
  const { stdout } = await run('nvidia-smi', ['--query-gpu=memory.used', '--format=csv,noheader,nounits']);
  return Number(stdout.split('\n')[0]);
}

/** The card is shared with the desktop, so the peak counts from the use just before the run. */
async function withVideoMemory(card, work) {
  // The driver tool knows only NVIDIA cards. A built-in card uses the main memory.
  if (card.vendor !== 'nvidia') return { ...(await work()), addedVideoMemoryMb: null };
  const before = await videoMemory();
  let peak = before;
  let active = true;
  const polling = (async () => {
    while (active) {
      peak = Math.max(peak, await videoMemory());
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  })();
  try {
    const result = await work();
    return { ...result, addedVideoMemoryMb: peak - before };
  } finally {
    active = false;
    await polling;
  }
}

await mkdir(directory, { recursive: true });
// This part of the portrait is as large as the largest result, so each result has real detail to match.
const photo = { ...(await loadUpscaleScan()).small, crop: [1000, 500, 4096, 3072] };
const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const { server, url } = await startPaintServer();
const browser = await chromium.launch({ channel, args });
const evidence = { browser: browser.version(), channel, cases: [] };
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await page.goto(url);
  await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
  evidence.card = await page.evaluate(async () => {
    const { vendor, architecture } = (await navigator.gpu.requestAdapter()).info;
    return { vendor, architecture };
  });
  for (const model of ['general', 'video', 'photo']) {
    // The first run also downloads the model and prepares the card, so the sizes after it are timed.
    const warm = { model, scale: 4, photo, name: `${model}-warm`, directory, width: 96, height: 72 };
    await runRealUpscaleCase(page, warm);
    // Photo x4plus is far slower, so it gets the smallest size.
    for (const size of model === 'photo' ? sizes.slice(0, 1) : sizes) {
      const name = `${model}-${size.width}`;
      const result = await withVideoMemory(evidence.card, () =>
        runRealUpscaleCase(page, { ...size, model, photo, name, directory, tiled: true }),
      );
      assert.equal(result.provider, 'GPU', `${name} ran on the graphics card`);
      const { durationMs, tileCount, provider, addedVideoMemoryMb } = result;
      evidence.cases.push({ name, model, ...size, durationMs, tileCount, provider, addedVideoMemoryMb });
    }
  }
  evidence.passed = true;
} finally {
  await browser.close();
  server.close();
  await writeFile(join(directory, 'gpu.json'), JSON.stringify(evidence, null, 2) + '\n');
}
console.table(evidence.cases);
