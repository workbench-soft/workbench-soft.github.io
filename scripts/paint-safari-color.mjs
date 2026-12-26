import assert from 'node:assert/strict';
import { openCombinedProject, saveCombinedProject } from './paint-browser-combined-project.mjs';
import { assertExactPixels, openExactProject, readArtwork } from './paint-browser-exact-fixture.mjs';
import { openEditor } from './paint-safari-tab.mjs';

/** A color correction of translucent layers is one exact Undo step and stays editable in the saved project. */
export async function verifySafariColor(browser, url) {
  const { page, errors } = await openEditor(browser, url);
  await openExactProject(page);
  const before = await readArtwork(page);
  const dialog = page.getByRole('dialog', { name: 'Color correction' });
  const exposure = dialog.getByRole('spinbutton', { name: 'Exposure (EV)' });
  await page.locator('#colorCorrection').click();
  await exposure.fill('0.5');
  await exposure.blur();
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  const after = await readArtwork(page);
  assert.ok(!after.equals(before), 'The correction changes the picture');
  await page.locator('#undo').click();
  assertExactPixels(await readArtwork(page), before, 'Undo of a correction');
  await page.locator('#redo').click();
  assertExactPixels(await readArtwork(page), after, 'Redo of a correction');
  const file = await saveCombinedProject(page);
  await openCombinedProject(page, file);
  assertExactPixels(await readArtwork(page), after, 'A reopened correction');
  await page.locator('#colorCorrection').click();
  assert.equal(await exposure.inputValue(), '0.5', 'The correction stays editable');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await page.close();
  assert.deepEqual(errors, []);
  console.log('Color correction: exact Undo, Redo and reopening, and the setting stays editable');
}
