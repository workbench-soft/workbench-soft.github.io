import assert from 'node:assert/strict';
import { createPaintAudit } from './paint-browser-quality-audit.mjs';
import { verifyTransparencyFocus, verifyTransparencyTarget } from './paint-browser-export-checkbox.mjs';

async function withExportDialog(browser, url, axe, run) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    const trigger = page.locator('#save[data-paint-react]');
    await trigger.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Export image' });
    await dialog.waitFor();
    const audit = await createPaintAudit(page, axe);
    await run(dialog, audit);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement?.id === 'save');
  } finally {
    await page.close();
  }
}

async function verifyQuality(dialog) {
  const slider = dialog.getByRole('slider', { name: /Quality/ });
  await slider.press('ArrowLeft');
  assert.equal(await slider.inputValue(), '91');
  assert.equal(await dialog.locator('#exportQualityValue').textContent(), '91%');
  assert.equal(await slider.evaluate((element) => element === document.activeElement), true);
}

async function verifyOpaqueBackground(dialog, audit, format) {
  const { transparency, label } = await verifyTransparencyTarget(dialog);
  assert.equal(await transparency.isChecked(), true);
  await transparency.press('Space');
  assert.equal(await transparency.isChecked(), false);
  await verifyTransparencyFocus(label);
  await dialog.getByLabel('Background', { exact: true }).waitFor();
  await audit(format + ' opaque export');
  await label.click();
  assert.equal(await transparency.isChecked(), true);
  assert.equal(await dialog.locator('#exportBackground').count(), 0);
  await audit(format + ' transparent export restored');
}

async function verifyLargeTextPresets(browser, url) {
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
    await verifyTransparencyTarget(dialog);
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

export async function verifyExportFormatAccessibility(browser, url, axe) {
  await verifyLargeTextPresets(browser, url);
  await withExportDialog(browser, url, axe, async (dialog, audit) => {
    assert.equal(await dialog.getByRole('combobox', { name: 'Format' }).inputValue(), 'image/png');
    assert.equal(await dialog.locator('#exportQuality').count(), 0);
    await verifyOpaqueBackground(dialog, audit, 'PNG');
  });
  await withExportDialog(browser, url, axe, async (dialog, audit) => {
    await dialog.getByRole('combobox', { name: 'Format' }).selectOption('image/jpeg');
    assert.equal(await dialog.getByRole('checkbox', { name: 'Preserve transparency' }).isDisabled(), true);
    await dialog.getByLabel('Background', { exact: true }).waitFor();
    await verifyQuality(dialog);
    await audit('JPEG export quality and background');
  });
  await withExportDialog(browser, url, axe, async (dialog, audit) => {
    await dialog.getByRole('combobox', { name: 'Format' }).selectOption('image/webp');
    await verifyQuality(dialog);
    await audit('WebP transparent export quality');
    await verifyOpaqueBackground(dialog, audit, 'WebP');
  });
}
