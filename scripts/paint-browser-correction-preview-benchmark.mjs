import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { cpus, platform, release } from 'node:os';
import { join } from 'node:path';
import { openCorrectionAnalysisFixture } from './paint-browser-correction-analysis-fixture.mjs';
import { corrected, original } from './paint-browser-correction-preview-pixels.mjs';
import { previewMisses, summarizePreview } from './paint-browser-correction-preview-report.mjs';
import { previewTargets, verifyPreviewTarget } from './paint-browser-correction-preview-target.mjs';
import { measureCorrectionPreview } from './paint-browser-correction-preview-timing.mjs';
import { startPaintServer } from './paint-browser-server.mjs';

const { chromium } = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'))('playwright');
const size = { width: 4000, height: 2000 };
const samples = (values) => values.map((value) => ({ value, pixel: corrected(value) }));
const separated = samples(Array.from({ length: 24 }, (_, i) => (i % 2 ? -1 : 1) * (0.1 + Math.floor(i / 2) / 10)));
const sweep = samples(Array.from({ length: 35 }, (_, i) => (i - 18) / 10).filter(Boolean));
const continuous = [...sweep, ...sweep, ...sweep, ...sweep];
const runs = Number(process.env.PAINT_PREVIEW_RUNS ?? 3);
// The full Chromium build draws with the graphics card. The headless shell draws on the processor.
const gpu = process.env.PAINT_PREVIEW_GPU === '1';
const { server, url } = await startPaintServer();
const browser = await chromium.launch(gpu ? { headless: true, channel: 'chromium' } : { headless: true });

async function measure(name) {
  const { label, prepare } = previewTargets[name];
  const { page, dialog } = await openCorrectionAnalysisFixture(browser, url, '', false, undefined, prepare, size);
  try {
    await verifyPreviewTarget(dialog, name);
    const canvas = dialog.getByRole('img', { name: label });
    const slider = await dialog.getByRole('slider', { name: 'Exposure (EV)', exact: true }).elementHandle();
    await page.waitForFunction((label) => {
      const preview = document.querySelector('canvas[aria-label="' + label + '"]');
      return preview?.width === 512 && preview.getAttribute('aria-busy') === 'false';
    }, label);
    const uncorrected = original.join(',');
    const result = await canvas.evaluate(measureCorrectionPreview, { slider, separated, continuous, uncorrected });
    assert.equal(result.isolated.length, separated.length);
    assert.equal(result.continuous.at(-1).value, continuous.at(-1).value);
    return summarizePreview(result);
  } finally {
    await page.close();
  }
}

try {
  console.log(
    JSON.stringify({ browser: browser.version(), gpu, os: platform() + ' ' + release(), cpu: cpus()[0]?.model, size }),
  );
  const misses = [];
  for (let run = 1; run <= runs; run++) {
    for (const name of Object.keys(previewTargets)) {
      const summary = await measure(name);
      console.log(JSON.stringify({ run, target: name, ...summary }));
      misses.push(...previewMisses(name + ' run ' + run, summary));
    }
  }
  assert.deepEqual(misses, []);
} finally {
  await browser.close();
  server.close();
}
