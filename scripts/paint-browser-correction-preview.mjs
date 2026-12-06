import assert from 'node:assert/strict';
import { openCorrectionAnalysisFixture } from './paint-browser-correction-analysis-fixture.mjs';
import { previewProbe } from './paint-browser-correction-preview-probe.mjs';

const original = [140, 130, 120, 255];
const canvasSelector = 'canvas[aria-label="Layer preview: Before / After"]';

function corrected(ev) {
  return [...original.slice(0, 3).map((byte) => {
    const srgb = byte / 255;
    const linear = Math.min(1, ((srgb + 0.055) / 1.055) ** 2.4 * 2 ** ev);
    return Math.round(255 * (1.055 * linear ** (1 / 2.4) - 0.055));
  }), 255];
}

function waitPixel(page, expected, x = 50) {
  return page.waitForFunction(({ selector, x, expected }) => {
    const canvas = document.querySelector(selector);
    if (!canvas || canvas.getAttribute('aria-busy') !== 'false') return false;
    return Array.from(canvas.getContext('2d').getImageData(x, 30, 1, 1).data).every((value, index) => value === expected[index]);
  }, { selector: canvasSelector, x, expected });
}

async function verifyPreviewWorker(browser, url, axe) {
  const { page, dialog, audit } = await openCorrectionAnalysisFixture(browser, url, axe, false, 'worker');
  try {
    await waitPixel(page, original);
    await page.waitForFunction(() => window.__paintPreviewProbe.replies === 1);
    const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    const latencies = [];
    for (const ev of [0.2, 0.7, 1, 0.3, 0.9]) {
      const start = performance.now();
      await exposure.fill(String(ev));
      await exposure.blur();
      await waitPixel(page, corrected(ev));
      latencies.push(performance.now() - start);
    }
    await exposure.fill('0.1');
    await exposure.fill('0.5');
    await exposure.fill('1');
    await exposure.blur();
    await waitPixel(page, corrected(1));
    await audit('Latest worker preview');
    const requests = (await previewProbe(page)).requests;
    await dialog.getByRole('button', { name: 'Before', exact: true }).click();
    await waitPixel(page, original);
    await audit('Before cached preview');
    await dialog.getByRole('button', { name: 'After', exact: true }).click();
    await waitPixel(page, corrected(1));
    await audit('After cached preview');
    const split = dialog.getByRole('slider', { name: 'Before/after split', exact: true });
    await split.focus();
    await split.press('Home');
    for (let i = 0; i < 50; i++) await split.press('ArrowRight');
    assert.equal(await split.inputValue(), '50');
    await waitPixel(page, original, 40);
    await waitPixel(page, corrected(1), 80);
    assert.equal((await previewProbe(page)).requests, requests, 'split must not render new pixels');
    await audit('Keyboard split cached preview');
    await dialog.getByRole('checkbox', { name: 'Enable correction', exact: true }).uncheck();
    await waitPixel(page, original, 80);
    assert.equal((await previewProbe(page)).requests, requests);
    await audit('Disabled preview');
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    assert.equal((await previewProbe(page)).terminated, 1);
    latencies.sort((a, b) => a - b);
    console.log('Preview worker: exact pixels, coalescing, split cache, disposal; 100x60 CI interaction p95 ' + latencies.at(-1).toFixed(1) + ' ms');
  } finally {
    await page.close();
  }
}

async function verifyPreviewFallback(browser, url, axe) {
  const { page, dialog, audit } = await openCorrectionAnalysisFixture(browser, url, axe, false, 'unavailable');
  try {
    await waitPixel(page, original);
    const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    await exposure.fill('1');
    await exposure.blur();
    await waitPixel(page, corrected(1));
    assert.deepEqual(await previewProbe(page), { created: 1, requests: 0, replies: 0, terminated: 0 });
    await audit('Preview worker unavailable, CPU fallback');
    console.log('Preview worker unavailable: exact CPU fallback pixels and accessibility passed');
  } finally {
    await page.close();
  }
}

export async function verifyCorrectionPreview(browser, url, axe) {
  await verifyPreviewWorker(browser, url, axe);
  await verifyPreviewFallback(browser, url, axe);
}
