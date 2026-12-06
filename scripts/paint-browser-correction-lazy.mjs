import assert from 'node:assert/strict';
import { verifyCorrectionRendererRetry } from './paint-browser-correction-lazy-retry.mjs';

async function verifyColdProject(browser, url) {
  const context = await browser.newContext({ locale: 'en-US' });
  try {
    const page = await context.newPage();
    const requests = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.endsWith('/color-correction-renderer.js')) requests.push(request.url());
    });
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    assert.equal(requests.length, 0, 'ordinary startup must not fetch correction rendering');
    const fixture = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 16;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, 16, 16);
      const keys = [
        'exposure',
        'brightness',
        'contrast',
        'highlights',
        'shadows',
        'whites',
        'blacks',
        'temperature',
        'tint',
        'saturation',
        'vibrance',
      ];
      const values = Object.fromEntries(keys.map((key) => [key, key === 'exposure' ? 1 : 0]));
      return {
        format: 'workbench-paint',
        version: 2,
        width: 16,
        height: 16,
        active: 0,
        layers: [
          {
            name: 'Adjusted gray',
            visible: true,
            locked: false,
            opacity: 1,
            blend: 'source-over',
            png: canvas.toDataURL(),
            colorCorrection: { version: 1, enabled: true, recipe: { version: 1, strength: 100, values } },
          },
        ],
      };
    });
    await page.locator('#projectFile').setInputFiles({
      name: 'cold-correction.paint.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(fixture)),
    });
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    assert.equal(requests.length, 1, 'cold adjusted project must load exactly one renderer module');
    const pixel = await page
      .locator('#image')
      .evaluate((canvas) => Array.from(canvas.getContext('2d').getImageData(8, 8, 1, 1).data));
    assert.deepEqual(pixel, [176, 176, 176, 255], 'cold corrected project must render its recipe');
    console.log('Correction renderer: no startup request, one cold load, exact corrected pixels');
  } finally {
    await context.close();
  }
}

export async function verifyLazyCorrectionRenderer(browser, url, axe) {
  await verifyColdProject(browser, url);
  await verifyCorrectionRendererRetry(browser, url, axe);
}
