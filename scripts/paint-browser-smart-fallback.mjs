import assert from 'node:assert/strict';

export async function verifySmartFallback(browser, url) {
  const context = await browser.newContext();
  try {
    await context.route('https://cdn.jsdelivr.net/**', (route) => route.abort());
    const page = await context.newPage();
    await page.goto(url);
    const result = await page.evaluate(async () => {
      const w = 64;
      const h = 64;
      const rgba = new Uint8ClampedArray(w * h * 4).fill(255);
      for (let y = 20; y < 40; y++)
        for (let x = 20; x < 40; x++) {
          const i = (y * w + x) * 4;
          rgba[i] = rgba[i + 1] = rgba[i + 2] = 0;
        }
      const worker = new Worker(new URL('./smart-selection-worker.js', location.href), { type: 'module' });
      try {
        return await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(new Error('Smart fallback timed out')), 15000);
          worker.onerror = (event) => {
            clearTimeout(timeout);
            reject(new Error(event.message));
          };
          worker.onmessage = ({ data }) => {
            if (data.phase) return;
            clearTimeout(timeout);
            resolve({
              fallback: data.fallback,
              selected: data.mask?.[30 * w + 30],
              background: data.mask?.[0],
              error: data.error,
            });
          };
          worker.postMessage({ id: 1, key: 'fixture', w, h, x: 30, y: 30, method: 'ai', rgba });
        });
      } finally {
        worker.terminate();
      }
    });
    assert.equal(result.error, undefined);
    assert.equal(result.fallback, true);
    assert.equal(result.selected, 255);
    assert.equal(result.background, 0);
    console.log('Smart selection worker falls back to local recognition when AI runtime is unavailable');
  } finally {
    await context.close();
  }
}
