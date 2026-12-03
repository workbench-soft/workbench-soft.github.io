import assert from 'node:assert/strict';

export async function verifyAdvancedSettings(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    await page.locator('#recentFiles[data-paint-react]').click();
    const recovery = page.locator('#recoveryEnabled[data-paint-react]');
    await recovery.uncheck();
    assert.equal(await page.evaluate(() => localStorage.getItem('paint-local-recovery')), 'off');
    await page.keyboard.press('Escape');
    await page.reload();
    await page.locator('#recentFiles[data-paint-react]').click();
    assert.equal(await recovery.isChecked(), false);
    await recovery.check();
    assert.equal(await page.evaluate(() => localStorage.getItem('paint-local-recovery')), 'on');
    await page.keyboard.press('Escape');
    await page.locator('.tools[data-paint-react] [data-tool="text"]').click();
    const text = page.locator('#textContent[data-paint-react]');
    await text.fill('Hello Paint');
    await page.locator('#textFont').fill('serif');
    await page.locator('#textBold').check();
    await page.locator('#textItalic').check();
    await text.focus();
    await page.keyboard.press('End');
    await page.keyboard.press('b');
    assert.equal(await text.inputValue(), 'Hello Paintb');
    assert.equal(await page.locator('[data-tool="text"]').getAttribute('aria-pressed'), 'true');
    await page.locator('[data-tool="wand"]').click();
    await page.locator('#selectionMode[data-paint-react]').selectOption('subtract');
    await page.locator('[data-tool="smart"]').click();
    assert.equal(await page.locator('#smartX[data-paint-react]').getAttribute('max'), '959');
    assert.equal(await page.locator('#smartY[data-paint-react]').getAttribute('max'), '599');
    await page.locator('#smartX').fill('20');
    assert.equal(await page.locator('#smartX').inputValue(), '20');
    await page.locator('#smartMethod[data-paint-react]').selectOption('ai');
    assert.match(await page.locator('#status').textContent(), /AI mode/);
    await page.locator('#smartMethod').selectOption('fast');
    assert.match(await page.locator('#status').textContent(), /Fast mode/);
    assert.equal(await page.locator('#selectionMode').inputValue(), 'subtract');
    await page.locator('[data-tool="text"]').click();
    assert.equal(await text.inputValue(), 'Hello Paintb');
    assert.equal(await page.locator('#textFont').inputValue(), 'serif');
    assert.equal(await page.locator('#textBold').isChecked(), true);
    assert.equal(await page.locator('#textItalic').isChecked(), true);
  } finally {
    await page.close();
  }
}
