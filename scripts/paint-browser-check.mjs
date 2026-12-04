import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { startPaintServer } from './paint-browser-server.mjs';
import { startOfflineProxy } from './paint-browser-offline.mjs';
import { verifyRecovery } from './paint-browser-storage.mjs';
import { verifyProjectionSurface } from './paint-browser-projection-surface.mjs';
import { verifyRecentDialog } from './paint-browser-recent.mjs';
import { verifyInpaintBrush } from './paint-browser-inpaint-brush.mjs';
import { verifyInpaintWorker } from './paint-browser-workers.mjs';
import { verifyMoveTool } from './paint-browser-move.mjs';
import { verifyUpscaleDialog } from './paint-browser-upscale-dialog.mjs';
import { verifyUpscaleResults } from './paint-browser-upscale-results.mjs';
import { verifyExportDialog } from './paint-browser-export.mjs';
import { verifyEditorForms } from './paint-browser-editor-forms.mjs';
import { verifyAdvancedSettings } from './paint-browser-advanced-settings.mjs';
import { verifyReactTools } from './paint-browser-react-tools.mjs';
import { verifyReactLayers } from './paint-browser-react-layers.mjs';
import { verifyAlignment } from './paint-browser-alignment.mjs';
import { verifyDisconnectedIllustration } from './paint-browser-illustration.mjs';
import { verifySelectionMove } from './paint-browser-selection-move.mjs';
import { verifySelectionMask } from './paint-browser-selection-mask.mjs';
import { verifySmartFallback } from './paint-browser-smart-fallback.mjs';
import { verifyBoundedMove } from './paint-browser-bounded-move.mjs';
import { verifyOffCanvasMove } from './paint-browser-offcanvas.mjs';
import { verifyImportOriginal } from './paint-browser-import-original.mjs';
import { verifyCombinedHistory } from './paint-browser-combined-history.mjs';
import { verifyRecoveryIdentity } from './paint-browser-recovery-identity.mjs';
import { verifyLargeHistory } from './paint-browser-large-history.mjs';
import { verifyInputLatency } from './paint-browser-input-latency.mjs';
import { verifyBrushFeather } from './paint-browser-brush.mjs';
import { verifyFillAndEyedropper } from './paint-browser-fill.mjs';
import { verifyShapePixels } from './paint-browser-shapes.mjs';
import { verifyRasterCommits } from './paint-browser-raster-commits.mjs';
import { verifyCollaboration } from './paint-browser-collaboration.mjs';
import { verifyRoomControls } from './paint-browser-room-controls.mjs';
import { verifyGenerationControls } from './paint-browser-generations.mjs';
import { verifyPenAndTouch } from './paint-browser-pen-touch.mjs';
import { verifyRasterCompositing, verifyTextModifiers } from './paint-browser-raster.mjs';

const require = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
const { chromium } = require('playwright');
const axe = require.resolve('axe-core/axe.min.js');
const { server, url } = await startPaintServer();
let browser;
let offline;
try {
  if (process.env.PAINT_BROWSER_OFFLINE === '1') offline = await startOfflineProxy(url);
  browser = await chromium.launch({ headless: true, proxy: offline?.proxy });
  await offline?.verify(browser);
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  const networkErrors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('requestfailed', (request) => networkErrors.push(request.url() + ': ' + request.failure()?.errorText));
  page.on('response', (response) => {
    if (response.status() >= 400) networkErrors.push(response.status() + ' ' + response.url());
  });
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
      throw new Error('Paint initialization failed: ' + [...errors, ...networkErrors].join('; '), { cause: error });
    });
  if (process.env.PAINT_BROWSER_DIST === '1') {
    assert.equal(await page.locator('header[data-paint-shell="header"]').count(), 1);
    assert.equal(await page.locator('header #file[type="file"][accept="image/*"]').count(), 1);
    assert.equal(await page.locator('header #recentFiles[aria-haspopup="dialog"]').count(), 1);
    assert.equal(await page.locator('header[data-paint-react] > #save[data-paint-react]').count(), 1);
    assert.equal(await page.locator('header .commands > #new[data-paint-react]').count(), 1);
    assert.equal(await page.locator('header .commands > #recentFiles[data-paint-react]').count(), 1);
    assert.equal(await page.locator('header .history > #undo[data-paint-react]').count(), 1);
    assert.equal(await page.locator('main > #viewport[data-paint-shell="viewport"]').count(), 1);
    assert.equal(await page.locator('footer[data-paint-shell="status"]').count(), 1);
    assert.equal(await page.locator('main > aside[data-paint-shell="properties"]').count(), 1);
    assert.equal(await page.locator('aside #layerList').count(), 1);
    assert.equal(await page.locator('aside #projectFile[type="file"]').count(), 1);
    assert.equal(await page.locator('#image').count(), 1);
    assert.equal(await page.locator('#overlay').count(), 1);
    await page.locator('#new[data-paint-react]').waitFor();
    for (const name of ['editor', 'inpaint', 'upscale', 'recent', 'export']) {
      await page.locator('[data-paint-dialog-root="' + name + '"]').waitFor({ state: 'attached' });
      assert.equal(await page.locator('[data-paint-dialog-root="' + name + '"]').count(), 1);
    }
    assert.equal(await page.locator('dialog[data-paint-bootstrap]').count(), 0);
    assert.equal(
      await page.locator('dialog#aiDialog, dialog#upscaleDialog, dialog#recoveryPanel, dialog#exportDialog').count(),
      0,
    );
    assert.equal(await page.locator('#aiForm').count(), 1);
    assert.equal(await page.locator('#upscaleForm').count(), 1);
    assert.equal(await page.locator('#recoveryEnabled').count(), 1);
    await page.locator('#fit[data-paint-react]').waitFor();
    assert.equal(await page.locator('footer[data-paint-react] > #status[role="status"]').count(), 1);
    assert.equal(await page.locator('footer[data-paint-react] > #dimensions').count(), 1);
    await page.locator('#size[data-paint-react]').waitFor();
    await page.locator('#addGuide[data-paint-react]').waitFor();
    await page.locator('#rulersEnabled[data-paint-react]').waitFor();
    await page.locator('#liftCopy[data-paint-react]').waitFor();
    await page.locator('#projectSave[data-paint-react]').waitFor();
    assert.equal(await page.locator('#smartX[data-paint-react]').count(), 1);
    assert.equal(await page.locator('aside[data-paint-react]').count(), 1);
    assert.equal(await page.locator('aside .paint-field-slot, [data-paint-property-panel]').count(), 0);
    assert.equal(await page.locator('aside > #addGuide[data-paint-react]').count(), 1);
    assert.equal(await page.locator('#sizeOption > #size[data-paint-react]').count(), 1);
    assert.equal(await page.locator('#recoveryEnabled[data-paint-react]').count(), 1);
    await page.locator('.tools[data-paint-react] [data-tool="brush"]').waitFor();
    await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
    assert.equal(await page.locator('aside[data-paint-react] > .layer-panel > label > #layerBlend').count(), 1);
    assert.equal(await page.locator('.layer-panel > #layerList[data-paint-react]').count(), 1);
    assert.equal(await page.locator('.layer-panel > .layer-actions > #layerAdd[data-paint-react]').count(), 1);
    assert.equal(await page.locator('.layer-panel > .layer-actions > #projectSave[data-paint-react]').count(), 1);
    assert.equal(await page.locator('#undo').isDisabled(), true);
    assert.equal(await page.locator('#redo').isDisabled(), true);
  }
  const layout = await page.evaluate(() => ({
    bodyDisplay: getComputedStyle(document.body).display,
    viewportPosition: getComputedStyle(document.getElementById('viewport')).position,
    height: document.documentElement.scrollHeight,
    innerHeight,
    stylesheets: [...document.styleSheets].map((sheet) => sheet.href),
  }));
  assert.equal(layout.bodyDisplay, 'flex', 'Paint stylesheet must be applied: ' + JSON.stringify(layout));
  assert.equal(layout.viewportPosition, 'relative', 'Canvas viewport must be positioned');
  assert.ok(layout.height <= layout.innerHeight + 1, 'Paint must fit the viewport');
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
  if (process.env.PAINT_BROWSER_DIST === '1') {
    await verifyReactTools(browser, url);
    await verifyAdvancedSettings(browser, url);
    await verifyEditorForms(browser, url, axe);
    await verifyExportDialog(browser, url);
    await verifyUpscaleDialog(browser, url);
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
  if (process.env.PAINT_BROWSER_DIST === '1') await verifyReactLayers(browser, url);
  await verifyAlignment(page);
  await verifyRecovery(page);
  await verifyProjectionSurface(page);
  await verifyInpaintWorker(page);
  await verifyInpaintBrush(browser, url);
  await verifyRasterCompositing(page);
  await verifyTextModifiers(page);
  await verifyRecentDialog(browser, url);
  await verifyMoveTool(browser, url);
  await verifySelectionMove(browser, url);
  await verifyDisconnectedIllustration(browser, url);
  await verifySelectionMask(browser, url);
  await verifySmartFallback(browser, url);
  await verifyBoundedMove(browser, url);
  await verifyOffCanvasMove(browser, url);
  await verifyImportOriginal(browser, url);
  await verifyCombinedHistory(browser, url);
  await verifyUpscaleResults(browser, url);
  await verifyRecoveryIdentity(browser, url);
  await verifyBrushFeather(browser, url);
  await verifyInputLatency(browser, url);
  await verifyLargeHistory(browser, url);
  await verifyFillAndEyedropper(browser, url);
  await verifyShapePixels(browser, url);
  await verifyRasterCommits(browser, url);
  await verifyCollaboration(browser, url);
  await verifyRoomControls(browser);
  await verifyGenerationControls(browser);
  await verifyPenAndTouch(browser, url);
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
  await page.locator('#recentFiles').click();
  assert.ok(
    await page.locator('#recoveryPanel').evaluate((dialog) => dialog.getBoundingClientRect().right <= innerWidth),
  );
  await page.keyboard.press('Escape');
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
  offline?.close();
  server.close();
}
