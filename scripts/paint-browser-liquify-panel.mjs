import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { openCombinedProject } from './paint-browser-combined-project.mjs';
import { liquifyEditorProject } from './paint-browser-liquify-project.mjs';
import { verifyLiquifyPanelLayout } from './paint-browser-liquify-layout.mjs';

const sizes = [
  { width: 1280, height: 900 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
];

// The published editor only: the standalone page has no React sidebar.
export async function verifyLiquifyPanel(browser, url, axe) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  const pixels = () =>
    page
      .locator('#image')
      .evaluate((canvas) => [...canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data]);
  const entry = page.locator('#liquify');
  const dialog = page.getByRole('dialog', { name: 'Liquify' });
  const preview = dialog.getByRole('application', { name: 'Image to reshape' });
  const apply = dialog.getByRole('button', { name: 'Apply', exact: true });
  const undo = page.locator('#undo');
  async function drag() {
    const box = await preview.boundingBox();
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width / 2 - 20, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 20, y, { steps: 5 });
    await page.mouse.up();
  }
  try {
    await openCombinedProject(page, Buffer.from(JSON.stringify(await liquifyEditorProject(page))));
    const original = await pixels();

    await entry.click();
    await drag();
    assert.deepEqual(await pixels(), original, 'The document waits for Apply');
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    await dialog.waitFor({ state: 'detached' });
    assert.deepEqual(await pixels(), original);
    assert.equal(await undo.isDisabled(), true, 'Cancel leaves history alone');
    assert.equal(await entry.evaluate((button) => button === document.activeElement), true);

    await entry.click();
    await page.addScriptTag({ path: axe });
    await verifyLiquifyPanelLayout(page, dialog, sizes);
    await dialog.getByLabel('Mode').selectOption('bloat');
    await dialog.getByRole('spinbutton', { name: /Brush size/ }).fill('40');
    await preview.focus();
    await page.keyboard.press('Space');
    await dialog.getByText('Stroke in progress.', { exact: false }).waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await dialog.isVisible(), true, 'Escape drops the stroke before it closes the dialog');
    await page.keyboard.press('Space');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
    const before = dialog.getByRole('button', { name: 'Show original' });
    await before.click();
    assert.equal(await before.getAttribute('aria-pressed'), 'true');
    await before.click();
    await apply.click();
    await dialog.waitFor({ state: 'detached' });
    const changed = await pixels();
    assert.notDeepEqual(changed, original);
    await undo.click();
    assert.deepEqual(await pixels(), original);
    assert.equal(await undo.isDisabled(), true, 'Apply makes one undo entry');
    await page.locator('#redo').click();
    assert.deepEqual(await pixels(), changed);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
