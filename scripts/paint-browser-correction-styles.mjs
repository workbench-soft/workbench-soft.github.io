import assert from 'node:assert/strict';
import { autoPhotographyEditor } from './paint-browser-auto-photography-editor.mjs';

export async function verifyPhotoStyles(browser, url) {
  const page = await browser.newPage({ locale: 'en-US', acceptDownloads: true });
  try {
    await page.goto(url);
    await page.waitForSelector('#layerList .layer-row', { state: 'attached' });
    const data = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const ctx = c.getContext('2d'),
        image = ctx.createImageData(128, 128);
      for (let i = 0; i < 16384; i++) {
        const v = 40 + ((i * 113) % 135);
        image.data.set([v - 10, v, v + 30, 255], i * 4);
      }
      ctx.putImageData(image, 0, 0);
      return c.toDataURL().split(',')[1];
    });
    const fixture = { width: 128, height: 128, name: 'Landscape', input: Buffer.from(data, 'base64') };
    const { project, open, canvas, dialog, waitPreview, action, download, close } = autoPhotographyEditor(
      page,
      null,
      fixture,
    );
    await open(project);
    const original = await canvas();
    await page.locator('#colorCorrection').click();
    const style = dialog.getByRole('combobox', { name: 'Photo style' });
    await dialog.locator('[role=status] summary').first().waitFor();
    assert.equal(await style.inputValue(), '1');
    const split = dialog.getByRole('slider', { name: 'Before/after split' });
    assert.equal(await split.inputValue(), '50');
    const box = await dialog.locator('canvas').first().boundingBox();
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.75, y, { steps: 4 });
    await page.mouse.up();
    // WebKit can deliver the last pointer move after the driver's call returns.
    await page.waitForFunction((input) => input.value === '75', await split.elementHandle(), { timeout: 5000 });
    await split.press('ArrowLeft');
    assert.equal(await split.inputValue(), '74');
    await action('After').click();
    const preview = () => canvas('canvas[aria-label="Layer preview: Before / After"]');
    const results = new Set();
    for (const mode of ['1', '0', '2', '3', '4']) {
      if (mode !== '1') await style.selectOption(mode);
      await page.waitForFunction((value) => {
        const select = document.querySelector('select[aria-label="Photo style"]');
        return select?.value === value && !select.disabled;
      }, mode);
      await waitPreview();
      results.add((await preview()).toString('base64'));
    }
    assert.equal(results.size, 5);
    const strength = dialog.getByRole('spinbutton', { name: 'Strength — Value', exact: true });
    for (const value of ['0', '200', '100']) {
      await strength.fill(value);
      await strength.blur();
      await waitPreview();
      assert.equal((await preview()).equals(original), value === '0');
    }
    const expected = await preview();
    await action('Apply').click();
    await close();
    assert.ok((await canvas()).equals(expected), 'styled preview matches full render');
    const saved = JSON.parse((await download('#projectSave')).toString());
    await open(saved);
    assert.ok((await canvas()).equals(expected), 'styled project reopens unchanged');
    await page.locator('#colorCorrection').click();
    assert.equal(await style.inputValue(), '4');
    console.log('All five photo styles, strength, full render and project round trip passed');
  } finally {
    await page.close();
  }
}
