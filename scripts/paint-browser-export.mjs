import assert from 'node:assert/strict';
import { verifyExportFormatAccessibility } from './paint-browser-export-a11y.mjs';

export async function verifyExportDialog(browser, url, axe) {
  await verifyExportFormatAccessibility(browser, url, axe);
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  try {
    await page.goto(url);
    await page.locator('#save[data-paint-react]').click();
    const dialog = page.locator('#exportDialog[data-paint-modal]');
    await dialog.waitFor();
    await dialog.getByRole('button', { name: '50%' }).click();
    assert.equal(await page.locator('#exportWidth').inputValue(), '480');
    assert.equal(await page.locator('#exportHeight').inputValue(), '300');
    await page.locator('#exportWidth').fill('320');
    assert.equal(await page.locator('#exportHeight').inputValue(), '200');
    await page.locator('#exportFormat').selectOption('image/jpeg');
    assert.equal(await page.locator('#exportTransparent').isDisabled(), true);
    await page.locator('#exportBackground').waitFor();
    await page.locator('#exportQuality').waitFor();
    await page.locator('#exportFormat').selectOption('image/png');
    assert.equal(await page.locator('#exportQuality').count(), 0);
    await page.locator('#exportName').fill('test-export');
    const download = page.waitForEvent('download');
    await page.locator('#exportConfirm').click();
    assert.equal((await download).suggestedFilename(), 'test-export.png');
    await dialog.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.getElementById('save') === document.activeElement);
    await page.locator('#save').click();
    await dialog.waitFor();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.getElementById('save') === document.activeElement);
  } finally {
    await page.close();
  }
}
