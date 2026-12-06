import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';

const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const { server, url } = await startPaintServer();
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.on('console', (message) => console.log('Browser:', message.text()));
  page.on('requestfailed', (request) => console.log('Request failed:', request.url(), request.failure()?.errorText));
  await page.goto(url);
  const result = await page.evaluate(async () => {
    const w = 256;
    const h = 256;
    const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#eeeeee';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#164ca0';
    ctx.fillRect(40, 64, 64, 128);
    ctx.fillStyle = '#bb321d';
    ctx.beginPath();
    ctx.arc(190, 128, 36, 0, Math.PI * 2);
    ctx.fill();
    const rgba = ctx.getImageData(0, 0, w, h).data;
    const worker = new Worker(new URL('./smart-selection-worker.js', location.href), { type: 'module' });
    const phases = [];
    try {
      const request = (id, x, y, frame) =>
        new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Real AI inference timed out')), 180000);
          worker.onerror = (event) => {
            clearTimeout(timeout);
            reject(new Error(event.message));
          };
          worker.onmessage = ({ data }) => {
            if (data.id !== id) return;
            if (data.phase) {
              phases.push(data.phase);
              return;
            }
            clearTimeout(timeout);
            const mask = data.mask;
            resolve({
              fallback: data.fallback ?? false,
              error: data.error ?? null,
              size: mask?.length ?? 0,
              prompt: mask?.[y * w + x] ?? 0,
              area: mask?.reduce((sum, value) => sum + Number(value > 0), 0) ?? 0,
            });
          };
          worker.postMessage({ id, key: 'two-objects', w, h, x, y, method: 'ai', ...frame });
        });
      const first = await request(1, 72, 128, { rgba });
      const second = first.fallback || first.error ? null : await request(2, 190, 128);
      return { first, second, phases, size: w * h };
    } finally {
      worker.terminate();
    }
  });
  console.log('Real AI worker result:', JSON.stringify(result));
  assert.ok(result.phases.includes('encoding'), 'actual model must encode the image');
  assert.ok(result.phases.includes('decoding'), 'actual model must decode a prompt');
  for (const output of [result.first, result.second]) {
    assert.ok(output, 'both prompts must complete');
    assert.equal(output.error, null);
    assert.equal(output.fallback, false, 'fast recognition is not AI evidence');
    assert.equal(output.size, result.size);
    assert.equal(output.prompt, 255);
    assert.ok(output.area > 10 && output.area < result.size * 0.95, 'nontrivial object mask');
  }
  console.log('Real neural segmentation and cached image prompt passed');
} finally {
  await browser?.close();
  server.close();
}
