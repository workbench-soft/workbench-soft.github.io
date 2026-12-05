import assert from 'node:assert/strict';
import { verifyPaintSidebar } from './paint-browser-sidebar.mjs';

export async function verifyPaintShell(page) {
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
  await verifyPaintSidebar(page);
}
