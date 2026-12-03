import assert from 'node:assert/strict';

export async function verifyReactLayers(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.locator('#layerList[data-paint-react] .layer-row').first().waitFor();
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
