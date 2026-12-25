import { drag } from './paint-browser-move.mjs';
import { select } from './paint-browser-versioned-utils.mjs';

export async function importImage(page) {
  const png = await page.evaluate(() => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 120, height: 40 });
    const context = canvas.getContext('2d');
    context.fillStyle = '#a531bb';
    context.fillRect(10, 5, 100, 30);
    return canvas.toDataURL().split(',')[1];
  });
  const file = { name: 'Imported.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') };
  await page.locator('#layerFile').setInputFiles(file);
}

export async function createText(page) {
  await page.locator('[data-tool="text"]').click();
  await page.locator('#textContent').fill('Shared');
  await page.locator('#size').fill('12');
  await page.locator('#color').fill('#112233');
  await drag(page, { x: 4, y: 4 }, { x: 4, y: 4 });
}

export const editText = (value, during) => async (page) => {
  await select(page, 'Shared');
  await page.locator('[data-tool="text"]').click();
  await page.locator('#editText').click();
  const dialog = page.getByRole('dialog', { name: 'Edit text layer' });
  await dialog.getByRole('textbox', { name: 'Text', exact: true }).fill(value);
  await during?.();
  await dialog.getByRole('button', { name: 'Apply text' }).click();
};
