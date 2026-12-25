import assert from 'node:assert/strict';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { drag } from './paint-browser-pointer.mjs';
import { select } from './paint-browser-versioned-utils.mjs';
import { retouchLayers } from './paint-browser-v3-retouch-project.mjs';

const tool = (page, id) => page.locator(`[data-tool="${id}"]`).click();

/** Fills a selected area with the local model. `during` runs while the preview is open. */
export const inpaintArea = (from, to, during) => async (page) => {
  await select(page, retouchLayers.target);
  await tool(page, 'rectSelect');
  await drag(page, from, to);
  await page.locator('#aiFillSelection').click();
  const dialog = page.locator('#aiDialog');
  await dialog.waitFor();
  await dialog.locator('#aiMode').selectOption('local');
  const before = await digest(page);
  await dialog.locator('#aiGenerate').click();
  await dialog.locator('#aiPreview').waitFor();
  assert.equal(await digest(page), before, 'A preview does not change the artwork');
  if (during) {
    await during();
    await dialog.locator('#aiPreview').waitFor({ state: 'hidden' });
    await dialog.getByText('The shared artwork changed. Repair again.').waitFor();
    await dialog.locator('#aiGenerate').click();
    await dialog.locator('#aiPreview').waitFor();
  }
  await dialog.locator('#aiGenerate').click();
  await dialog.waitFor({ state: 'hidden' });
  await page.keyboard.press('Control+d');
};

/** Picks the dark mark with Smart select and drags it to another place. */
export async function smartMove(page) {
  await select(page, retouchLayers.target);
  await tool(page, 'smart');
  await page.locator('#smartMethod').selectOption('fast');
  await page.locator('#smartX').fill('70');
  await page.locator('#smartY').fill('24');
  await page.locator('#smartSelectPoint').click();
  await page.locator('#status', { hasText: 'Object selected.' }).waitFor();
  await drag(page, { x: 70, y: 24 }, { x: 80, y: 34 });
}

/** Starts a recognition that does not end by itself, runs `during`, and expects a clear stop. */
export async function interruptedSmartSelect(page, during) {
  let release;
  const gate = new Promise((resolve) => (release = resolve));
  const worker = '**/smart-selection-worker.js*';
  await page.route(worker, (route) => gate.then(() => route.abort()));
  try {
    await select(page, retouchLayers.target);
    await tool(page, 'smart');
    await page.locator('#smartMethod').selectOption('fast');
    await page.locator('#smartSelectPoint').click();
    await page.locator('#smartCancel:enabled').waitFor();
    await during();
    await page.locator('#smartCancel:enabled').waitFor({ state: 'detached' });
  } finally {
    release();
    await page.unroute(worker);
  }
}

export async function tiltShift(page) {
  await select(page, retouchLayers.target);
  await page.keyboard.press('Control+d');
  await page.locator('#tiltShift').click();
  const dialog = page.getByRole('dialog', { name: 'Tilt Shift' });
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await dialog.waitFor({ state: 'detached' });
}
