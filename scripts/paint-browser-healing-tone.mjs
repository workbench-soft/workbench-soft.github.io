import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { openCombinedProject } from './paint-browser-combined-project.mjs';
import { digest } from './paint-browser-collaboration-utils.mjs';
import { drag, pixel } from './paint-browser-move.mjs';

async function openHealingToneProject(page) {
  const project = await page.evaluate(() => {
    const width = 112;
    const height = 88;
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    const context = canvas.getContext('2d');
    const image = context.createImageData(width, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const texture = y % 2 ? 8 : -8;
        const tone = [165 + Math.floor(x / 4), 130 + Math.floor(y / 4), 108];
        const wrinkle = x === 77 && Math.abs(y - 44) < 5 ? 52 : 0;
        const color =
          x < 54
            ? [52 + Math.floor(x / 3) + texture, 48 + Math.floor(y / 4) + texture, 45 + texture]
            : tone.map((channel) => channel - wrinkle);
        image.data.set([...color, 255], (y * width + x) * 4);
      }
    }
    context.putImageData(image, 0, 0);
    const layer = {
      name: 'Healing tone reference',
      png: canvas.toDataURL(),
      visible: true,
      locked: false,
      opacity: 1,
      blend: 'source-over',
    };
    return { format: 'workbench-paint', version: 1, width, height, active: 0, layers: [layer] };
  });
  await openCombinedProject(page, Buffer.from(JSON.stringify(project)));
}

export async function verifyHealingTone(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  try {
    await openHealingToneProject(page);
    const original = await digest(page);
    const donor = await pixel(page, 30, 44);
    const wrinkle = await pixel(page, 77, 44);
    const skin = await pixel(page, 78, 44);
    await page.locator('[data-tool="healing"]').click();
    await page.locator('#status', { hasText: 'Retouch tools ready.' }).waitFor();
    await page.locator('#size').fill('18');
    await page.locator('#feather').fill('50');
    await page.locator('#strength').fill('50');
    const box = await page.locator('#image').boundingBox();
    await page.keyboard.down('Alt');
    try {
      await page.mouse.click(box.x + (30.5 * box.width) / 112, box.y + (44.5 * box.height) / 88);
    } finally {
      await page.keyboard.up('Alt');
    }
    assert.match(await page.locator('#status').innerText(), /Source set/);
    await page.locator('#cloneAnchor').waitFor({ state: 'visible' });
    assert.equal(await digest(page), original, 'Alt source selection leaves raster bytes alone');
    const undo = page.locator('#undo');
    assert.equal(await undo.isDisabled(), true, 'Choosing a source creates no history');

    const target = { x: 77.5, y: 44.5 };
    await drag(page, target, target);
    const healed = await pixel(page, 77, 44);
    for (let i = 0; i < 3; i++) {
      assert.ok(healed[i] > wrinkle[i] && healed[i] < skin[i], 'Low strength reduces the wrinkle without erasing it');
    }
    assert.deepEqual(await pixel(page, 30, 44), donor, 'Healing leaves the source intact');
    assert.equal(healed[3], wrinkle[3]);
    const edited = await digest(page);
    await undo.click();
    assert.equal(await digest(page), original);
    assert.equal(await undo.isDisabled(), true);
    await page.locator('#redo').click();
    assert.equal(await digest(page), edited);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
