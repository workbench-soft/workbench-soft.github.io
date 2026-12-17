import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { openCombinedProject } from './paint-browser-combined-project.mjs';
import { liquifyEditorProject } from './paint-browser-liquify-project.mjs';

export async function readLayers(page) {
  return page.evaluate(async () => {
    const { getPaintPort } = await import('/paint/modules/paint-port-registry.js');
    const { rows } = getPaintPort(document, 'layer-port').getState();
    return rows.map(({ canvas, name }) => ({
      name,
      pixels: [...canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data],
    }));
  });
}

export async function withLiquifyApplyFixture(browser, url, exercise) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  try {
    const project = await liquifyEditorProject(page, true);
    await openCombinedProject(page, Buffer.from(JSON.stringify(project)));
    const original = await readLayers(page);
    const dialog = page.getByRole('dialog', { name: 'Liquify' });
    const preview = dialog.getByRole('application', { name: 'Image to reshape' });
    const apply = dialog.getByRole('button', { name: 'Apply', exact: true });
    const cancel = dialog.getByRole('button', { name: 'Cancel', exact: true });
    const undo = page.locator('#undo');
    await page.locator('#liquify').click();
    await dialog.getByLabel('Mode').selectOption('bloat');
    await preview.focus();
    for (const key of ['Space', 'ArrowRight', 'Space']) await page.keyboard.press(key);
    const warped = await preview
      .locator('canvas')
      .evaluate((canvas) => [...canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data]);
    const source = original.find(({ name }) => name === 'Liquify source');
    assert.notDeepEqual(warped, source.pixels, 'A changed preview makes the Apply guard observable');
    await exercise({ page, dialog, apply, cancel, undo, original, warped });
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
