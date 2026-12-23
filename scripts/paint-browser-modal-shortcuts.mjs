import assert from 'node:assert/strict';

const dialogs = [
  '#new',
  '#save',
  '#recentFiles',
  '#upscale',
  '#layerRename',
  '#colorCorrection',
  '#tiltShift',
  '#liquify',
];

const press = (page, key) =>
  page.evaluate((key) => {
    const code = 'Key' + key.toUpperCase();
    const event = new KeyboardEvent('keydown', { key, code, bubbles: true, cancelable: true });
    document.getElementById('stage').dispatchEvent(event);
  }, key);
const erasing = (page) => page.locator('[data-tool="eraser"][aria-pressed="true"]').count();

// A key that reaches the canvas while a React modal is open must not change the tool.
export async function verifyModalShortcuts(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    for (const trigger of dialogs) {
      await page.locator(trigger + ':enabled').click();
      const modal = page.locator('[data-paint-modal]');
      await modal.waitFor();
      await press(page, 'e');
      assert.equal(await erasing(page), 0, trigger + ' blocks shortcuts');
      await page.keyboard.press('Escape');
      await modal.waitFor({ state: 'detached' });
      await press(page, 'e');
      assert.equal(await erasing(page), 1, trigger + ' restores shortcuts');
      await press(page, 'b');
    }
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
