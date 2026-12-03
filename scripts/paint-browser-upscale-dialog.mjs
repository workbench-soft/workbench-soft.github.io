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
    await form.locator('#upscaleFactor').selectOption('2');
    assert.match(await form.locator('#upscaleDimensions').textContent(), /1920 × 1200/);
    await form.locator('#upscaleModelManager summary').click();
    await form.locator('#modelStorageInfo').waitFor();
    const firstModel = form.locator('#modelCacheList button').first();
    await firstModel.waitFor();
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
    await firstModel.waitFor();
    assert.equal(await firstModel.evaluate((node) => node === window.paintModelRow), true);
    await page.setViewportSize({ width: 375, height: 667 });
    assert.ok(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth + 1));
    await form.locator('#upscaleClose').click();
    await dialog.waitFor({ state: 'hidden' });
  } finally {
    await page.close();
  }
}
