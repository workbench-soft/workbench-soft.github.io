import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { openCombinedProject } from './paint-browser-combined-project.mjs';
import { liquifyEditorProject } from './paint-browser-liquify-project.mjs';
import { drag, pixel } from './paint-browser-move.mjs';

export async function verifySmudgeSelection(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  try {
    const project = await liquifyEditorProject(page);
    project.layers[0].png = await page.evaluate(
      ({ width, height }) => {
        const canvas = Object.assign(document.createElement('canvas'), { width, height });
        const context = canvas.getContext('2d');
        context.fillStyle = 'rgba(255, 0, 0, 0.5)';
        context.fillRect(0, 0, width / 2, height);
        context.fillStyle = 'rgba(0, 0, 255, 0.75)';
        context.fillRect(width / 2, 0, width / 2, height);
        return canvas.toDataURL();
      },
      { width: project.width, height: project.height },
    );
    await openCombinedProject(page, Buffer.from(JSON.stringify(project)));
    await page.locator('[data-tool="rectSelect"]').click();
    await page.locator('#selectionFeather').fill('8');
    await drag(page, { x: 30, y: 29 }, { x: 80, y: 59 });
    await page.locator('.tools[data-paint-react] [data-tool="smudge"]').click();
    await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor({ timeout: 15000 });
    await page.locator('#size').fill('30');
    await page.locator('#feather').fill('0');
    await page.locator('#strength').fill('50');

    const sample = (y) => pixel(page, 53, y);
    const original = await sample(36);
    assert.ok(original[3] > 128 && original[3] < 255, 'The blue side is translucent');
    await drag(page, { x: 37, y: 34 }, { x: 65, y: 34 });
    const edge = await sample(30);
    const interior = await sample(36);
    assert.deepEqual(await sample(28), original, 'Pixels just outside the selection stay exact');
    assert.ok(edge[0] > original[0] && edge[0] < interior[0], 'The feathered edge receives less red pigment');
    assert.ok(interior[3] >= 127 && interior[3] < edge[3] && edge[3] < original[3], 'Alpha follows selection coverage');

    await page.locator('#undo').click();
    assert.deepEqual(await sample(30), original, 'Undo restores the original edge RGBA');
    assert.deepEqual(await sample(36), original, 'Undo restores the original interior RGBA');
    await page.locator('#redo').click();
    assert.deepEqual(await sample(30), edge, 'Redo restores the feathered edge RGBA');
    assert.deepEqual(await sample(36), interior, 'Redo restores the smudged interior RGBA');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
