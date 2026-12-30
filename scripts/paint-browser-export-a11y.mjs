import assert from 'node:assert/strict';
import { createPaintAudit } from './paint-browser-quality-audit.mjs';
import { verifyCheckboxFocus, verifyCheckboxTarget } from './paint-browser-export-checkbox.mjs';
import { verifyAspectRatio } from './paint-browser-export-aspect.mjs';
import { verifyFormatKeyboard } from './paint-browser-export-select.mjs';
import { verifyLargeTextPresets } from './paint-browser-export-presets.mjs';

async function withExportDialog(browser, url, axe, run) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(url);
    const trigger = page.locator('#save[data-paint-react]');
    await trigger.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Export image' });
    await dialog.waitFor();
    await page.waitForFunction(() => {
      const title = document.querySelector('#exportDialog')?.getAttribute('aria-labelledby');
      return !!title && document.getElementById(title) === document.activeElement;
    });
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('#exportName').evaluate((field) => field === document.activeElement), true);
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
  const { checkbox: transparency, label } = await verifyCheckboxTarget(dialog, 'Preserve transparency');
  assert.equal(await transparency.isChecked(), true);
  // Firefox shows the focus ring only when the keyboard moved the focus.
  await transparency.focus();
  await transparency.press('Shift+Tab');
  await dialog.page().keyboard.press('Tab');
  assert.equal(await transparency.evaluate((element) => element === document.activeElement), true);
  await transparency.press('Space');
  assert.equal(await transparency.isChecked(), false);
  await verifyCheckboxFocus(label);
  await dialog.getByLabel('Background', { exact: true }).waitFor();
  await audit(format + ' opaque export');
  await label.click();
  assert.equal(await transparency.isChecked(), true);
  assert.equal(await dialog.locator('#exportBackground').count(), 0);
  await audit(format + ' transparent export restored');
}

export async function verifyExportFormatAccessibility(browser, url, axe) {
  await verifyLargeTextPresets(browser, url);
  await withExportDialog(browser, url, axe, async (dialog, audit) => {
    assert.equal(await dialog.getByRole('combobox', { name: 'Format' }).inputValue(), 'image/png');
    assert.equal(await dialog.locator('#exportQuality').count(), 0);
    await verifyFormatKeyboard(dialog, audit);
    await verifyAspectRatio(dialog, audit);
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
