import assert from 'node:assert/strict';
import { sampleSoakMemory } from './paint-browser-soak-memory.mjs';

async function prepareRaster() {
  const { createSmudgeStroke } = await import('/paint/modules/smudge-stroke.js');
  const canvas = Object.assign(document.createElement('canvas'), { width: 4000, height: 2000 });
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.fillStyle = '#254276';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#d64b35';
  for (let x = 0; x < canvas.width; x += 64) context.fillRect(x, 0, 32, canvas.height);
  const reads = { count: 0, maxPixels: 0 };
  const raster = {
    canvas,
    getImageData(x, y, w, h) {
      reads.count++;
      reads.maxPixels = Math.max(reads.maxPixels, w * h);
      return context.getImageData(x, y, w, h);
    },
    putImageData: context.putImageData.bind(context),
  };
  const sample = () => Array.from(context.getImageData(3900, 1950, 1, 1).data);
  window.smudgeSoak = { createSmudgeStroke, raster, reads, sample, outside: sample() };
}

function exerciseBatch(batch) {
  const { createSmudgeStroke, raster } = window.smudgeSoak;
  const timings = [];
  let maxDirtyPixels = 0;
  for (let index = 0; index < 12; index++) {
    const x = 256 + (index % 6) * 512;
    const y = 160 + batch * 440 + Math.floor(index / 6) * 180;
    const stroke = createSmudgeStroke(raster, { x, y }, { size: 128, strength: 0.8, feather: 0.6 });
    for (let step = 1; step <= 8; step++) {
      const start = performance.now();
      const dirty = stroke.move({ x: x + step * 24, y });
      timings.push(performance.now() - start);
      if (!dirty) throw new Error('The Smudge move did not change the striped fixture.');
      maxDirtyPixels = Math.max(maxDirtyPixels, dirty.w * dirty.h);
    }
    stroke.finish();
  }
  timings.sort((a, b) => a - b);
  return { moves: timings.length, p95MoveMs: timings[Math.ceil(timings.length * 0.95) - 1], maxDirtyPixels };
}

export async function verifySmudgeEndurance(browser, url) {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  try {
    await page.goto(url);
    const pageSession = await page.context().newCDPSession(page);
    const browserSession = await browser.newBrowserCDPSession();
    try {
      const memory = () => sampleSoakMemory(pageSession, browserSession);
      const baseline = await memory();
      await page.evaluate(prepareRaster);
      const batches = [];
      for (let batch = 0; batch < 4; batch++) {
        const result = await page.evaluate(exerciseBatch, batch);
        assert.ok(result.maxDirtyPixels <= 154 * 131, 'Dirty region fits the brush and one move');
        batches.push({ strokes: (batch + 1) * 12, ...result, memory: await memory() });
      }
      const evidence = await page.evaluate(() => {
        const { reads, raster, sample, outside } = window.smudgeSoak;
        const protectedPixel = sample();
        raster.canvas.width = raster.canvas.height = 0;
        delete window.smudgeSoak;
        return { reads, protectedPixel, outside };
      });
      assert.ok(evidence.reads.count >= 384 && evidence.reads.maxPixels <= 131 ** 2, 'Reads fit one dab');
      assert.deepEqual(evidence.protectedPixel, evidence.outside);
      const report = { pixels: 8_000_000, brushSize: 128, baseline, batches, ...evidence, released: await memory() };
      console.log(JSON.stringify({ smudge: report }));
      return report;
    } finally {
      await pageSession.detach();
      await browserSession.detach();
    }
  } finally {
    await page.close();
  }
}
