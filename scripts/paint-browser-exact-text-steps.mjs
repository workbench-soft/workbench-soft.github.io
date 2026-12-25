import { drag } from './paint-browser-move.mjs';

const tool = (page, name) => page.locator('[data-tool="' + name + '"]').click();

/** The text runs past the right edge, so a move back has to bring whole letters into view. */
export async function addText(page) {
  await tool(page, 'text');
  await page.locator('#textContent').fill('Ag&\u00f8\nWave 42');
  await page.locator('#textFont').fill('serif');
  await page.locator('#textBold').check();
  await page.locator('#textItalic').check();
  for (const [id, value] of Object.entries({ size: '34', opacity: '70', color: '#c02468' }))
    await page.locator('#' + id).fill(value);
  await drag(page, { x: 38, y: 12 }, { x: 38, y: 12 });
}

export async function editText(page, value) {
  await page.locator('#editText').click();
  const dialog = page.getByRole('dialog', { name: 'Edit text layer' });
  const field = dialog.getByRole('textbox', { name: 'Text', exact: true });
  await field.waitFor();
  if (value === undefined) {
    const current = await field.inputValue();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    return current;
  }
  await field.fill(value);
  await dialog.getByRole('button', { name: 'Apply text' }).click();
  await dialog.waitFor({ state: 'hidden' });
  return value;
}

export async function press(page, key) {
  await tool(page, 'transform');
  await page.locator('#stage').focus();
  await page.keyboard.press(key);
}

async function opacity(page) {
  await page.locator('#layerOpacity').fill('45');
  await page.locator('#layerOpacity').blur();
}

async function brush(page) {
  await tool(page, 'brush');
  await page.locator('#size').fill('12');
  await drag(page, { x: 20, y: 50 }, { x: 100, y: 50 });
}

/** Each entry makes one Undo step. The last one turns the text into pixels. */
export const textSteps = [
  ['add a text', addText],
  ['change the words', (page) => editText(page, 'Quartz\njelly 8')],
  ['move it past the left edge', (page) => press(page, 'Shift+ArrowLeft')],
  ['turn it by 15 degrees', (page) => press(page, ']')],
  ['make it wider', (page) => press(page, 'Control+Shift+ArrowRight')],
  ['move it down', (page) => press(page, 'Shift+ArrowDown')],
  ['layer opacity', opacity],
  ['layer blend', (page) => page.locator('#layerBlend').selectOption('multiply')],
  ['duplicate the layer', (page) => page.locator('#layerDuplicate').click()],
  ['change the words of a turned text', (page) => editText(page, 'fjord')],
  ['paint on the text', brush],
];
