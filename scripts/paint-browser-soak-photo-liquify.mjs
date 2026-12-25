import assert from 'node:assert/strict';
import { digest } from './paint-browser-soak-photo-source.mjs';

// The canvas moves aside after the brush settings show, so its place counts once it holds still.
async function settledBox(page, canvas) {
  let box = await canvas.boundingBox();
  for (let still = 0; still < 3;) {
    await page.waitForTimeout(100);
    const next = await canvas.boundingBox();
    still = JSON.stringify(next) === JSON.stringify(box) ? still + 1 : 0;
    box = next;
  }
  return box;
}

/** Pushes the face once in the Liquify dialog and applies it. Returns the times of its 3 parts. */
export async function pushPhoto(page, round) {
  const before = await digest(page);
  const start = performance.now();
  await page.locator('#liquifyTool').click();
  const dialog = page.getByRole('dialog', { name: 'Liquify' });
  const canvas = dialog.getByRole('application', { name: 'Image to reshape' }).locator('canvas').first();
  await dialog.getByRole('slider', { name: 'Strength' }).waitFor();
  const openMs = performance.now() - start;
  const box = await settledBox(page, canvas);
  const [x, y] = [box.x + box.width * (0.42 + (round % 4) * 0.05), box.y + box.height * 0.36];
  const pushed = performance.now();
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 8, y + 3, { steps: 6 });
  await page.mouse.up();
  const applied = performance.now();
  const after = await canvas.boundingBox();
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await dialog.waitFor({ state: 'detached' });
  const applyMs = performance.now() - applied;
  const place = 'the push at ' + x + ',' + y + ' on ' + JSON.stringify({ box, after });
  assert.notEqual(await digest(page), before, 'Liquify changes the photo: ' + place);
  return { openMs, pushMs: applied - pushed, applyMs };
}
