import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { cpus, platform, release } from 'node:os';
import { join } from 'node:path';
import { openCorrectionAnalysisFixture } from './paint-browser-correction-analysis-fixture.mjs';
import { corrected } from './paint-browser-correction-preview-pixels.mjs';
import { measureCorrectionPreview } from './paint-browser-correction-preview-timing.mjs';
import { startPaintServer } from './paint-browser-server.mjs';

const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const axe = require.resolve('axe-core/axe.min.js');
const size = { width: 4000, height: 2000 };
const samples = (values) => values.map((value) => ({ value, pixel: corrected(value) }));
const separated = samples(Array.from({ length: 24 }, (_, i) => (i % 2 ? -1 : 1) * (0.1 + Math.floor(i / 2) / 10)));
const continuous = samples(Array.from({ length: 35 }, (_, i) => (i - 18) / 10).filter(Boolean));
const round = (value) => Number(value.toFixed(2));
function percentiles(frames) {
  const ms = frames.map((frame) => round(frame.canvas - frame.input)).sort((a, b) => a - b);
  return { p50Ms: ms[Math.ceil(ms.length * 0.5) - 1], p95Ms: ms[Math.ceil(ms.length * 0.95) - 1], maxMs: ms.at(-1) };
}

const { server, url } = await startPaintServer();
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const { page, dialog } = await openCorrectionAnalysisFixture(browser, url, axe, false, undefined, undefined, size);
  const canvas = dialog.getByRole('img', { name: 'Layer preview: Before / After' });
  const slider = await dialog.getByRole('slider', { name: 'Exposure (EV)', exact: true }).elementHandle();
  await page.waitForFunction(() => {
    const preview = document.querySelector('canvas[aria-label="Layer preview: Before / After"]');
    return preview?.getContext('2d').getImageData(Math.floor(preview.width / 2), 0, 1, 1).data[0] === 140;
  });
  const result = await canvas.evaluate(measureCorrectionPreview, { slider, separated, continuous });
  assert.equal(result.isolated.length, separated.length);
  assert.equal(result.continuous.at(-1).value, continuous.at(-1).value);
  assert.ok(result.width * result.height < size.width * size.height, 'interactive preview must be downsampled');
  const elapsed = result.continuous.at(-1).canvas - result.start;
  const inputElapsed = result.inputTimes.at(-1) - result.inputTimes[0];
  console.log(
    JSON.stringify(
      {
        browser: browser.version(),
        os: platform() + ' ' + release(),
        cpu: cpus()[0]?.model,
        document: size,
        preview: { width: result.width, height: result.height },
        isolated: { ...percentiles(result.isolated), frames: result.isolated },
        continuous: {
          ...percentiles(result.continuous),
          inputs: continuous.length,
          inputFps: round(((continuous.length - 1) * 1000) / inputElapsed),
          rendered: result.continuous.length,
          fps: round((result.continuous.length * 1000) / elapsed),
          frames: result.continuous,
        },
      },
      null,
      2,
    ),
  );
} finally {
  await browser?.close();
  server.close();
}
