import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const axe = require.resolve('axe-core/axe.min.js');
const routes = {
  '/paint/': ['public/paint/index.html', 'text/html'],
  '/paint/drawing-core.js': ['node_modules/@workbench-soft/drawing-core/index.js', 'text/javascript'],
  '/paint/icon.svg': ['public/paint/icon.svg', 'image/svg+xml'],
  '/paint/smart-selection-worker.js': ['public/paint/smart-selection-worker.js', 'text/javascript'],
};
const server = createServer(async (req, res) => {
  const staticAsset = /^\/paint\/(modules\/[a-z0-9-]+\.js|styles\/[a-z0-9-]+\.css)$/.exec(req.url);
  const route =
    routes[req.url] ||
    (staticAsset && [
      'public/paint/' + staticAsset[1],
      staticAsset[1].endsWith('.css') ? 'text/css' : 'text/javascript',
    ]);
  if (!route) {
    res.writeHead(404).end();
    return;
  }
  try {
    const data = await readFile(route[0]);
    res.writeHead(200, { 'Content-Type': route[1] }).end(data);
  } catch {
    res.writeHead(500).end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port + '/paint/';
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.drawImage;
    window.paintWrites = [];
    CanvasRenderingContext2D.prototype.drawImage = function (...args) {
      if (this.canvas.id === 'image' && args.length === 9) window.paintWrites.push(args[7] * args[8]);
      return original.apply(this, args);
    };
  });
  await page.goto(url);
  await page.locator('#stage').waitFor();
  await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
  await page.addScriptTag({ path: axe });
  async function audit(label) {
    const violations = await page.evaluate(async () => {
      const result = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
      });
      return result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
    });
    console.log(label + ' accessibility:', JSON.stringify(violations));
    assert.deepEqual(violations, [], label + ' accessibility violations');
  }
  await audit('Editor');
  const repaired = await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const worker = new Worker(new URL('./modules/inpaint-worker.js', location.href), { type: 'module' });
        const timer = setTimeout(() => {
          worker.terminate();
          reject(new Error('Repair worker timed out'));
        }, 5000);
        const finish = (error, result) => {
          clearTimeout(timer);
          worker.terminate();
          if (error) reject(new Error(error));
          else resolve(Array.from(result));
        };
        worker.onmessage = ({ data }) => finish(data.error, data.result);
        worker.onerror = (error) => finish(error.message);
        const pixels = new Uint8ClampedArray([20, 40, 60, 255, 255, 0, 0, 255, 20, 40, 60, 255]);
        const coverage = new Uint8ClampedArray(12);
        coverage[7] = 255;
        worker.postMessage({ w: 3, h: 1, pixels, coverage, texture: true, blend: 'auto' });
      }),
  );
  assert.deepEqual(repaired, [20, 40, 60, 255, 20, 40, 60, 255, 20, 40, 60, 255]);
  console.log('Local repair module worker passed');
  const stage = page.locator('#stage');
  await stage.focus();
  await page.keyboard.press('e');
  assert.equal(await page.locator('[data-tool="eraser"]').getAttribute('aria-pressed'), 'true');
  await page.locator('#size').focus();
  await page.keyboard.press('b');
  assert.equal(await page.locator('[data-tool="eraser"]').getAttribute('aria-pressed'), 'true');
  await stage.focus();
  await page.keyboard.press('b');
  const box = await stage.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 45, y, { steps: 15 });
  await page.mouse.up();
  const result = await page.evaluate(() => {
    const canvas = document.getElementById('image');
    const pixel = [...canvas.getContext('2d').getImageData(480, 300, 1, 1).data];
    return { pixel, writes: window.paintWrites };
  });
  assert.notDeepEqual(result.pixel, [255, 255, 255, 255], 'stroke rendered');
  assert.ok(result.writes.length > 0 && Math.max(...result.writes) < (960 * 600) / 4, 'dirty rectangle writes');
  console.log('Largest brush write:', Math.max(...result.writes), 'of', 960 * 600, 'pixels');
  await page.locator('#undo').click();
  const restored = await page.evaluate(() => [
    ...document.getElementById('image').getContext('2d').getImageData(480, 300, 1, 1).data,
  ]);
  assert.deepEqual(restored, [255, 255, 255, 255], 'undo restores exact pixels');
  await page.locator('#redo').click();
  await page.locator('#upscale').click();
  await audit('AI upscale dialog');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#upscaleDialog').isVisible(), false);
  await page.locator('#save').click();
  await audit('Export dialog');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 375, height: 667 });
  await page.locator('#upscale').click();
  assert.ok(
    await page.locator('#upscaleDialog').evaluate((dialog) => dialog.scrollWidth <= dialog.clientWidth + 1),
    'mobile dialog reflows',
  );
  await page.keyboard.press('Escape');
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'mobile page has no horizontal overflow',
  );
  assert.deepEqual(errors, [], 'No uncaught browser errors');
  console.log('Paint browser checks passed');
} finally {
  await browser?.close();
  server.close();
}
