import assert from 'node:assert/strict';

export async function verifyReactLayers(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
    await page.locator('#layerBlend[data-paint-react]').waitFor();
    const list = page.locator('#layerList');
    const count = await list.locator('.layer-row').count();
    await page.locator('#layerAdd').click();
    assert.equal(await list.locator('.layer-row').count(), count + 1);
    const active = list.locator('[data-active="true"]');
    const visibility = active.getByRole('button', { name: /^Visibility of / });
    const lock = active.getByRole('button', { name: /^Lock / });
    await visibility.click();
    assert.equal(await visibility.getAttribute('aria-pressed'), 'false');
    await visibility.click();
    assert.equal(await visibility.getAttribute('aria-pressed'), 'true');
    await lock.click();
    assert.equal(await lock.getAttribute('aria-pressed'), 'true');
    await lock.click();
    assert.equal(await lock.getAttribute('aria-pressed'), 'false');
    await page.locator('#layerBlend').selectOption('multiply');
    assert.equal(await page.locator('#layerBlend').inputValue(), 'multiply');
    await page.locator('#layerOpacity').fill('40');
    assert.equal(await page.locator('#layerOpacityValue').textContent(), '40%');
    await page.locator('#undo').click();
    assert.equal(await page.locator('#layerOpacity').inputValue(), '100');
    await page.locator('#redo').click();
    assert.equal(await page.locator('#layerOpacity').inputValue(), '40');
    await page.locator('#layerRename').click();
    const dialog = page.getByRole('dialog', { name: 'Rename layer' });
    await dialog.waitFor();
    await dialog.getByRole('textbox', { name: 'Layer name' }).fill('Ink layer');
    await dialog.getByRole('button', { name: 'Rename', exact: true }).click();
    assert.equal(await active.locator('.layer-select span').textContent(), 'Ink layer');
    assert.equal(await page.locator('#layerRename').evaluate((el) => el === document.activeElement), true);
    await page.locator('#undo').click();
    assert.notEqual(await active.locator('.layer-select span').textContent(), 'Ink layer');
    await page.locator('#redo').click();
    await active.locator('.layer-select').dblclick();
    await dialog.getByRole('textbox', { name: 'Layer name' }).fill('Cancelled name');
    await page.keyboard.press('Escape');
    assert.equal(await dialog.isVisible(), false);
    assert.equal(await active.locator('.layer-select span').textContent(), 'Ink layer');
    const name = active.locator('.layer-select');
    await name.focus();
    await page.locator('#layerDelete').evaluate((button) => button.click());
    assert.equal(await list.locator('.layer-row').count(), count);
    assert.equal(
      await list.locator('[data-active="true"] .layer-select').evaluate((button) => button === document.activeElement),
      true,
    );
  } finally {
    await page.close();
  }
}
