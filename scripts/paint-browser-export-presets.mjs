import assert from 'node:assert/strict';
import { verifyCheckboxTarget } from './paint-browser-export-checkbox.mjs';
import { verifyFormatTarget } from './paint-browser-export-select.mjs';

export async function verifyLargeTextPresets(browser, url) {
  const page = await browser.newPage({ viewport: { width: 320, height: 640 } });
  try {
    await page.goto(url);
    await page.locator('#save[data-paint-react]').press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Export image' });
    await dialog.waitFor();
    await dialog.evaluate((element) => {
      element.style.fontSize = '32px';
      element.dir = 'rtl';
      // Exercise wider glyph metrics as well as doubled text size.
      for (const button of element.querySelectorAll('.presets button')) button.style.letterSpacing = '2px';
    });
    assert.ok(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth + 1));
    const format = await verifyFormatTarget(dialog, true);
    await format.selectOption('image/jpeg');
    assert.equal(await format.inputValue(), 'image/jpeg');
    assert.ok(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth + 1));
    await format.selectOption('image/png');
    await verifyCheckboxTarget(dialog, 'Preserve aspect ratio');
    await verifyCheckboxTarget(dialog, 'Preserve transparency');
    const presets = dialog.locator('.presets button');
    assert.equal(await presets.count(), 3);
    const targets = await presets.evaluateAll((buttons) =>
      buttons.map((button) => ({
        width: button.offsetWidth,
        height: button.offsetHeight,
        top: button.offsetTop,
        scrollWidth: button.scrollWidth,
        clientWidth: button.clientWidth,
      })),
    );
    assert.ok(
      targets.every(({ width, height }) => width >= 44 && height >= 44),
      JSON.stringify(targets),
    );
    assert.ok(
      targets.every(({ scrollWidth, clientWidth }) => scrollWidth <= clientWidth + 1),
      JSON.stringify(targets),
    );
    assert.ok(new Set(targets.map(({ top }) => top)).size <= 2, JSON.stringify(targets));
    await dialog.getByRole('button', { name: '50%' }).click();
    assert.equal(await dialog.locator('#exportWidth').inputValue(), '480');
  } finally {
    await page.close();
  }
}
