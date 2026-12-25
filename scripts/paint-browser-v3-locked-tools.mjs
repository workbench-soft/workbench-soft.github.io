import assert from 'node:assert/strict';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { drag } from './paint-browser-pointer.mjs';
import { select } from './paint-browser-versioned-utils.mjs';
import { retouchLayers } from './paint-browser-v3-retouch-project.mjs';
import { waitV3Generation } from './paint-browser-v3-service-actions.mjs';

const from = { x: 24, y: 18 };
const to = { x: 36, y: 30 };
const says = (page, text) => page.getByRole('status').filter({ hasText: text }).first().waitFor();

/** Tilt Shift, Inpaint and Smart select say why a locked layer stays as it is. */
export async function verifyV3LockedTools(page) {
  await select(page, retouchLayers.locked);
  const revision = (await waitV3Generation(page, 1)).revision;
  const pixels = await digest(page);
  const unchanged = async (tool) => {
    assert.equal(await digest(page), pixels, `${tool} leaves the pixels of a locked layer`);
    assert.equal((await waitV3Generation(page, 1)).revision, revision, `${tool} saves no edit of a locked layer`);
  };

  await page.locator('#tiltShift').click();
  await says(page, 'Select a visible, unlocked raster layer.');
  await unchanged('Tilt Shift');

  await page.locator('[data-tool="rectSelect"]').click();
  await drag(page, from, to);
  await page.locator('#aiFillSelection').click();
  await says(page, 'Select a visible, unlocked layer to edit.');
  assert.equal(await page.locator('#aiDialog').isVisible(), false, 'Inpaint does not open for a locked layer');
  await unchanged('Inpaint');

  await page.keyboard.press('Control+d');
  await page.locator('[data-tool="smart"]').click();
  await page.locator('#smartMethod').selectOption('fast');
  await page.locator('#smartSelectPoint').click();
  await says(page, 'Select a visible, unlocked layer first.');
  await drag(page, from, to);
  await unchanged('Smart select');
  await page.keyboard.press('Control+d');
}
