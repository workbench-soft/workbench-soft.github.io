import assert from 'node:assert/strict';

export async function verifyUpscaleDialog(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.locator('#upscale[data-paint-react]').click();
    const dialog = page.locator('#upscaleDialog[data-paint-modal]');
    await dialog.waitFor();
    const form = dialog.locator('#upscaleForm[data-paint-react]');
    await form.waitFor();
    const model = form.locator('#upscaleModel');
    await model.selectOption('general');
    const processing = form.locator('#upscaleProcessingLocation');
    assert.equal(await model.getAttribute('aria-describedby'), 'upscaleProcessingLocation');
    assert.match(await processing.textContent(), /Local processing: your image stays on this device/);
    assert.match(await dialog.textContent(), /private SeedVR2\s+sends the image/);
    await form.locator('#upscaleFactor').selectOption('2');
    await page.waitForFunction(() => /1920 × 1200/.test(document.getElementById('upscaleDimensions')?.textContent));
    assert.equal(await form.locator('#upscaleDimensions[data-paint-react]').count(), 1);
    assert.equal(await form.locator('#upscaleStatus[data-paint-react]').count(), 1);
    assert.equal(await form.locator('#upscaleProgress').isVisible(), false);
    assert.equal(await form.locator('#upscaleStart').isEnabled(), true);
    assert.equal(await form.locator('#seedvr2Option').evaluate((option) => option.disabled), true);
    assert.equal(await form.locator('#seedvr2Settings').isVisible(), false);
    const preview = form.locator('#upscalePreview[data-paint-react]');
    await preview.evaluate((node) => (window.paintUpscalePreview = node));
    assert.equal(await preview.isVisible(), false);
    assert.equal(await form.locator('#upscaleCompare').isVisible(), false);
    assert.equal(await form.locator('#upscaleSave').isVisible(), false);
    assert.equal(await form.locator('#upscaleUse').isVisible(), false);
    await form.locator('#upscaleFactor').selectOption('4');
    await page.waitForFunction(() => /3840 × 2400/.test(document.getElementById('upscaleDimensions')?.textContent));
    await form.locator('#upscaleFactor').selectOption('2');
    await form.locator('#upscaleModelManager summary').click();
    await form.locator('#modelStorageInfo').waitFor();
    const firstModel = form.locator('#modelCacheList button').first();
    await firstModel.waitFor();
    const list = form.locator('#modelCacheList');
    await page.waitForFunction(() => document.querySelectorAll('#modelCacheList .layer-actions').length === 3);
    assert.equal(await list.getAttribute('aria-busy'), 'false');
    const rows = list.locator('.layer-actions');
    for (const row of await rows.all()) {
      const label = await row.locator(':scope > span').textContent();
      const action = await row.locator('button').textContent();
      assert.ok(label && (action === 'Download' || action === 'Delete'));
      const name = action + ' ' + label;
      assert.equal(await list.getByRole('button', { name, exact: true }).count(), 1);
      assert.equal(await row.getByRole('button', { name, exact: true }).count(), 1);
    }
    console.log('React model cache actions have unique model-specific accessible names');
    await firstModel.evaluate((node) => (window.paintModelRow = node));
    await form.locator('#upscaleModel').evaluate((node) => (window.paintUpscaleField = node));
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.id === 'upscale');
    await page.locator('#upscale').click();
    await dialog.waitFor();
    assert.equal(await model.inputValue(), 'general');
    assert.equal(await form.locator('#upscaleFactor').inputValue(), '2');
    assert.equal(await model.evaluate((node) => node === window.paintUpscaleField), true);
    assert.equal(await preview.evaluate((node) => node === window.paintUpscalePreview), true);
    await firstModel.waitFor();
    assert.equal(await firstModel.evaluate((node) => node === window.paintModelRow), true);
    await page.setViewportSize({ width: 375, height: 667 });
    assert.ok(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth + 1));
    await form.locator('#upscaleClose').click();
    await dialog.waitFor({ state: 'hidden' });
    await page.route('**/paint/seedvr2/status', (route) => route.fulfill({ json: { available: true } }));
    await page.locator('#upscale').click();
    await dialog.waitFor();
    await page.waitForFunction(() => !document.getElementById('seedvr2Option')?.disabled);
    await model.selectOption('seedvr2');
    assert.match(await processing.textContent(), /Private processing: your image is sent to your configured ComfyUI/);
    assert.equal(await form.locator('#seedvr2Settings').isVisible(), true);
    await model.selectOption('general');
    assert.match(await processing.textContent(), /Local processing: your image stays on this device/);
    await form.locator('#upscaleClose').click();
    await dialog.waitFor({ state: 'hidden' });
    console.log('React upscale discloses local and private model processing locations');
  } finally {
    await page.close();
  }
}
