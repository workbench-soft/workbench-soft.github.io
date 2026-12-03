import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';
import { verifyViewportMotion } from './paint-browser-viewport.mjs';
import { verifyEditorControls } from './paint-browser-editor.mjs';
import { verifyRecovery } from './paint-browser-storage.mjs';
import { verifyRecentDialog } from './paint-browser-recent.mjs';
import { verifyInpaintWorker } from './paint-browser-workers.mjs';
import { verifyMoveTool } from './paint-browser-move.mjs';
import { verifyAlignment } from './paint-browser-alignment.mjs';
import { verifySelectionMove } from './paint-browser-selection-move.mjs';
import { verifyBoundedMove } from './paint-browser-bounded-move.mjs';
import { verifyRasterCompositing, verifyTextModifiers } from './paint-browser-raster.mjs';

const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const axe = require.resolve('axe-core/axe.min.js');
const { server, url } = await startPaintServer();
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
  await page
    .waitForFunction(() => document.querySelector('#layerList .layer-row'), undefined, { timeout: 10000 })
    .catch((error) => {
      throw new Error('Paint initialization failed: ' + errors.join('; '), { cause: error });
    });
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
  await page.locator('#recentFiles').click();
  await audit('Recent files dialog');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#recoveryPanel').isVisible(), false);
  await page.locator('[data-tool="smart"]').click();
  await audit('Smart selection');
  await page.locator('[data-tool="transform"]').click();
  await audit('Move tool');
  await page.locator('[data-tool="brush"]').click();
  await verifyAlignment(page);
  await verifyRecovery(page);
  await verifyInpaintWorker(page);
  await verifyRasterCompositing(page);
  await verifyTextModifiers(page);
  await verifyRecentDialog(browser, url);
  await verifyMoveTool(browser, url);
  await verifySelectionMove(browser, url);
  await verifyBoundedMove(browser, url);
  await verifyViewportMotion(browser, url);
  await verifyEditorControls(page, audit);
  assert.deepEqual(errors, [], 'No uncaught browser errors');
  console.log('Paint browser checks passed');
} finally {
  await browser?.close();
  server.close();
}
