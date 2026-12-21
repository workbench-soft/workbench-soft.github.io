import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { openCombinedProject } from './paint-browser-combined-project.mjs';
import { liquifyEditorProject } from './paint-browser-liquify-project.mjs';

export async function verifySmudge(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  const image = page.locator('#image');
  const undo = page.locator('#undo');
  const redo = page.locator('#redo');
  const strength = page.locator('#strength');
  const pixels = async () =>
    Buffer.from(await image.evaluate((canvas) => Array.from(canvas.getContext('2d').getImageData(0, 0, 96, 64).data)));

  try {
    const project = await liquifyEditorProject(page);
    await openCombinedProject(page, Buffer.from(JSON.stringify(project)));
    await page.locator('.tools[data-paint-react] [data-tool="smudge"]').click();
    await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor({ timeout: 15000 });
    await page.locator('#size').fill('24');
    await page.locator('#feather').fill('75');
    await strength.fill('100');

    const { x, y, width, height } = await image.boundingBox();
    const move = (column) => page.mouse.move(x + ((column + 0.5) * width) / 96, y + height / 2);
    async function stroke(columns) {
      await move(columns[0]);
      await page.mouse.down();
      for (const column of columns.slice(1)) await move(column);
      await page.mouse.up();
    }

    const before = await pixels();
    assert.equal(await undo.isDisabled(), true);
    await stroke([41]);
    assert.deepEqual(await pixels(), before, 'A stationary press leaves every byte unchanged');
    assert.equal(await undo.isDisabled(), true, 'A stationary press adds no history');

    const boundaryStroke = [38, 39, 46, 49, 56, 61];
    await stroke(boundaryStroke);
    const after = await pixels();
    const target = (32 * 96 + 52) * 4;
    assert.ok(after[target] > before[target], 'Smudge carries red pigment into the blue side');
    assert.ok(after[target + 2] < before[target + 2], 'Smudge mixes with the destination color');
    for (let offset = 0; offset < before.length; offset += 4) {
      const row = Math.floor(offset / (96 * 4));
      const column = (offset / 4) % 96;
      if (row < 18 || row > 46 || column < 24 || column > 75) {
        assert.equal(after.readUInt32LE(offset), before.readUInt32LE(offset), 'Pixels outside the stroke stay exact');
      }
    }

    await undo.click();
    assert.deepEqual(await pixels(), before, 'Undo restores all pixels');
    assert.equal(await undo.isDisabled(), true, 'The entire stroke creates one undo entry');
    await strength.fill('0');
    await stroke(boundaryStroke);
    assert.deepEqual(await pixels(), before, 'A zero-strength drag leaves every byte unchanged');
    assert.equal(await undo.isDisabled(), true, 'A zero-strength drag adds no history');
    await redo.click();
    assert.deepEqual(await pixels(), after, 'Redo after a no-op restores the exact stroke');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
