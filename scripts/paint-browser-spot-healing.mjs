import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { openCombinedProject } from './paint-browser-combined-project.mjs';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { liquifyEditorProject } from './paint-browser-liquify-project.mjs';
import { drag, pixel } from './paint-browser-move.mjs';

export async function verifySpotHealing(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  try {
    const project = await liquifyEditorProject(page);
    project.layers[0].png = await page.evaluate(
      ({ width, height }) => {
        const canvas = Object.assign(document.createElement('canvas'), { width, height });
        const context = canvas.getContext('2d');
        context.fillStyle = '#be957e';
        context.fillRect(0, 0, width, height);
        context.fillStyle = '#473329';
        for (const x of [27, 61, 67]) context.fillRect(x - 1, 30, 3, 3);
        context.fillStyle = '#304656';
        context.fillRect(85, 0, 11, height);
        return canvas.toDataURL();
      },
      { width: project.width, height: project.height },
    );
    await openCombinedProject(page, Buffer.from(JSON.stringify(project)));
    await page.locator('.tools[data-paint-react] [data-tool="spotHealing"]').click();
    await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor({ timeout: 15000 });
    await page.locator('#size').fill('16');
    await page.locator('#feather').fill('50');
    await page.locator('#strength').fill('100');

    const original = await digest(page);
    const skin = await pixel(page, 40, 31);
    const edge = await pixel(page, 85, 31);
    const box = await page.locator('#image').boundingBox();
    await page.mouse.click(box.x + (27.5 * box.width) / 96, box.y + (31.5 * box.height) / 64);
    assert.deepEqual(await pixel(page, 27, 31), skin, 'A tap heals a defect without choosing a donor');
    const afterTap = await digest(page);
    assert.notEqual(afterTap, original);
    const remaining = await pixel(page, 67, 31);
    assert.notDeepEqual(remaining, skin, 'The tap leaves distant blemishes untouched');

    await drag(page, { x: 61, y: 31 }, { x: 67, y: 31 });
    assert.deepEqual(await pixel(page, 61, 31), skin, 'The stroke heals its starting point');
    assert.deepEqual(await pixel(page, 67, 31), skin, 'The final short movement heals the second defect');
    assert.deepEqual(await pixel(page, 85, 31), edge, 'The neighboring edge remains unchanged');
    const afterStroke = await digest(page);
    const undo = page.locator('#undo');
    const redo = page.locator('#redo');
    await undo.click();
    assert.equal(await digest(page), afterTap);
    await undo.click();
    assert.equal(await digest(page), original);
    assert.equal(await undo.isDisabled(), true);
    await redo.click();
    assert.equal(await digest(page), afterTap);
    await redo.click();
    assert.equal(await digest(page), afterStroke);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
