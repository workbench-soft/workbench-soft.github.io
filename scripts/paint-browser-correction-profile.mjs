import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as fixture from './paint-browser-correction-profile-fixture.mjs';

async function download(page, button) {
  const pending = page.waitForEvent('download');
  await button.click();
  return readFile(await (await pending).path());
}

function readRaster(canvas) {
  return canvas.evaluate((element) => [
    ...element.getContext('2d').getImageData(0, 0, element.width, element.height).data,
  ]);
}

async function exportPng(page) {
  await page.locator('#save').click();
  const result = await download(page, page.locator('#exportConfirm'));
  assert.equal(result.toString('ascii', 37, 41), 'sRGB', 'transparent output carries its sRGB tag');
  return page.evaluate(
    async (url) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d', { colorSpace: 'srgb' });
      context.drawImage(image, 0, 0);
      return [...context.getImageData(0, 0, canvas.width, canvas.height).data];
    },
    'data:image/png;base64,' + result.toString('base64'),
  );
}

async function waitForPreview(page, original) {
  const selector = 'canvas[aria-label="Layer preview: Before / After"]';
  await page.waitForFunction(
    ({ selector, original }) => {
      const canvas = document.querySelector(selector);
      if (!canvas || canvas.getAttribute('aria-busy') !== 'false') return false;
      const firstPixel = canvas.getContext('2d').getImageData(0, 0, 1, 1).data;
      return firstPixel[0] > original[0];
    },
    { selector, original },
  );
  return readRaster(page.locator(selector));
}

export async function verifyTaggedProfileCorrection(browser, url) {
  const options = { viewport: { width: 1280, height: 900 }, acceptDownloads: true, locale: 'en-US' };
  const page = await browser.newPage(options);
  const pixels = () => readRaster(page.locator('#image'));
  const save = () => download(page, page.locator('#projectSave'));
  try {
    await fixture.openPaint(page, url);
    await fixture.openProfileFixture(page, false, pixels);
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const original = await fixture.openProfileFixture(page, true, pixels);
    await page.locator('#colorCorrection').click();
    const dialog = page.getByRole('dialog', { name: 'Color correction', exact: true });
    const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV) — Value', exact: true });
    await exposure.fill('0.5');
    await exposure.blur();
    const preview = await waitForPreview(page, original);
    fixture.assertProfileAlpha(preview);
    await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
    await dialog.waitFor({ state: 'hidden' });
    assert.deepEqual(await pixels(), preview, 'all preview pixels match the applied composite');
    await page.locator('#undo').click();
    assert.deepEqual(await pixels(), original);
    await page.locator('#redo').click();
    assert.deepEqual(await pixels(), preview);
    const project = await save();
    fixture.assertRetainedProfile(JSON.parse(project).layers[0]);
    await fixture.reloadRecoveredProfile(page);
    assert.deepEqual(await pixels(), preview, 'local autosave recovered the exact corrected pixels');
    fixture.assertRetainedProfile(JSON.parse(await save()).layers[0]);
    const reopened = await browser.newPage(options);
    try {
      await fixture.openPaint(reopened, url);
      await reopened.locator('#projectFile').setInputFiles({
        name: 'icc-correction.paint.json',
        mimeType: 'application/json',
        buffer: project,
      });
      await reopened.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
      assert.deepEqual(await readRaster(reopened.locator('#image')), preview);
      fixture.assertRetainedProfile(JSON.parse(await download(reopened, reopened.locator('#projectSave'))).layers[0]);
      assert.deepEqual(await exportPng(reopened), preview, 'all exported PNG pixels match the preview');
    } finally {
      await reopened.close();
    }
    console.log('W08 ICC and untagged imports, manual preview, Apply, Undo/Redo, save/reopen and PNG pixels passed');
  } finally {
    await page.close();
  }
}
