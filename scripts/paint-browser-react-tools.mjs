import assert from 'node:assert/strict';

export async function verifyReactTools(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    const palette = page.locator('.tools[data-paint-react]');
    const brush = palette.locator('[data-tool="brush"]');
    const eraser = palette.locator('[data-tool="eraser"]');
    const clone = palette.locator('[data-tool="clone"]');
    await brush.waitFor();
    assert.equal(await palette.locator('[data-tool]').count(), 17);
    await eraser.click();
    assert.equal(await eraser.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#stage').evaluate((el) => el === document.activeElement), true);
    await page.keyboard.press('b');
    assert.equal(await brush.getAttribute('aria-pressed'), 'true');
    await clone.focus();
    await page.keyboard.press('Enter');
    assert.equal(await clone.getAttribute('aria-pressed'), 'true');
    assert.equal(await clone.evaluate((el) => el === document.activeElement), true);
    await page.locator('#sample').click();
    assert.equal(await clone.getAttribute('data-sampling'), 'true');
    await brush.click();
    assert.equal(await clone.getAttribute('data-sampling'), 'false');
    assert.equal(await palette.locator('[aria-pressed="true"]').count(), 1);
  } finally {
    await page.close();
  }
}
