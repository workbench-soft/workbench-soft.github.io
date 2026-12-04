import assert from 'node:assert/strict';
import { pixel } from './paint-browser-move.mjs';

// Measure actual editor pointer delivery to completed Canvas compositing, not GPU presentation.
// Timing is a baseline, not a portable device SLA; deterministic coverage/dirty area are gated.
export async function verifyInputLatency(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const width = 3200;
    const height = 2400;
    const png = await page.evaluate(
      ({ width, height }) => {
        const canvas = Object.assign(document.createElement('canvas'), { width, height });
        const c = canvas.getContext('2d');
        c.fillStyle = '#fff';
        c.fillRect(0, 0, width, height);
        return canvas.toDataURL();
      },
      { width, height },
    );
    const project = {
      format: 'workbench-paint',
      version: 1,
      width,
      height,
      active: 0,
      layers: [{ name: 'Baseline', png, visible: true, locked: false, opacity: 1, blend: 'source-over' }],
    };
    await page.locator('#projectFile').setInputFiles({
      name: 'input-baseline.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(project)),
    });
    await page.waitForFunction(() => document.getElementById('status').textContent === 'Layered project opened.');
    await page.locator('[data-tool="brush"]').click();
    await page.locator('#size').fill('32');
    await page.locator('#opacity').fill('100');
    await page.locator('#color').fill('#000000');
    await page.locator('#brushFeather').fill('0');
    const box = await page.locator('#stage').boundingBox();
    const point = (x, y) => ({ x: box.x + (x * box.width) / width, y: box.y + (y * box.height) / height });
    const from = point(1300, 1200);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.evaluate(() => {
      const canvas = document.getElementById('image');
      const context = canvas.getContext('2d');
      const restore = context.restore.bind(context);
      const draw = context.drawImage.bind(context);
      const pending = [];
      const samples = [];
      const areas = [];
      let dirtyArea = 0;
      window.paintInputProbe = { samples, areas };
      document.getElementById('stage').addEventListener(
        'pointermove',
        (event) => {
          if (event.buttons & 1) pending.push(performance.now());
        },
        true,
      );
      context.drawImage = (...args) => {
        if (pending.length)
          dirtyArea = Math.max(dirtyArea, args.length === 9 ? args[3] * args[4] : canvas.width * canvas.height);
        return draw(...args);
      };
      context.restore = () => {
        restore();
        if (!pending.length || !dirtyArea) return;
        const now = performance.now();
        for (const start of pending.splice(0)) samples.push(now - start);
        areas.push(dirtyArea);
        dirtyArea = 0;
      };
    });
    for (let i = 1; i <= 24; i++) {
      const p = point(1300 + i * 24, 1200);
      await page.mouse.move(p.x, p.y);
      await page.waitForFunction((count) => window.paintInputProbe.samples.length >= count, i);
    }
    const probe = await page.evaluate(() => window.paintInputProbe);
    await page.mouse.up();
    assert.equal(probe.samples.length, 24, 'every delivered pointer move reached compositing');
    assert.equal(probe.areas.length, 24, 'one measured composite per separated pointer move');
    assert.ok(Math.max(...probe.areas) < width * height * 0.01, 'stroke previews remain bounded');
    for (let x = 1300; x <= 1876; x += 8) {
      assert.deepEqual(await pixel(page, x, 1200), [0, 0, 0, 255], 'continuous large-image stroke at ' + x);
    }
    const sorted = probe.samples.toSorted((a, b) => a - b);
    const quantile = (q) => Number(sorted[Math.ceil(sorted.length * q) - 1].toFixed(2));
    console.log(
      'Paint 7.68 MP input-to-composite baseline:',
      JSON.stringify({
        browser: browser.version(),
        samples: sorted.length,
        p50Ms: quantile(0.5),
        p95Ms: quantile(0.95),
        maxMs: quantile(1),
        maxDirtyPixels: Math.max(...probe.areas),
      }),
    );
  } finally {
    await page.close();
  }
}
