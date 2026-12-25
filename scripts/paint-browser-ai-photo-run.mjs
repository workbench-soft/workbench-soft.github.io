import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { installReferenceMask } from './paint-browser-ai-photo-geometry.mjs';
import { measureSelection } from './paint-browser-ai-photo-page.mjs';
import { startPaintServer } from './paint-browser-server.mjs';

const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');

/** Adds the raw model candidates to the worker replies, so a miss shows what the model offered. */
function instrumentWorker(source) {
  const anchor = 'const mask = bestObjectMask(masks.data, outputs.iou_scores.data, w, h, x, y);';
  assert.ok(source.includes(anchor), 'candidate diagnostic injection anchor');
  return source.replace(
    anchor,
    'self.postMessage({ id, phase: "candidates", candidates: masks.data, scores: outputs.iou_scores.data });\n    ' +
      anchor,
  );
}

/** Measures every case before it judges any, so one miss does not hide the others. */
export async function runSelectionChecks(cases, verify) {
  const { server, url } = await startPaintServer({ instrumentWorker });
  let browser;
  const failures = [];
  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.addInitScript(installReferenceMask);
    await page.goto(url);
    for await (const { name, ...input } of cases) {
      const result = await page.evaluate(measureSelection, input);
      console.log('Annotated selection:', name, input.method ?? 'ai', JSON.stringify(result));
      try {
        assert.equal(result.error, null);
        assert.equal(result.fallback, false, 'fast recognition is not AI evidence');
        assert.equal(result.maskSize, result.expectedSize);
        assert.equal(result.prompt, 255);
        verify(name, result);
      } catch (error) {
        failures.push(`${name}: ${error.message}`);
      }
    }
    assert.deepEqual(failures, []);
  } finally {
    await browser?.close();
    server.close();
  }
}
