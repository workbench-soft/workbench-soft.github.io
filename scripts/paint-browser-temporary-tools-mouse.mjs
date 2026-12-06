import assert from 'node:assert/strict';
import {
  expectTemporaryTool,
  temporaryPoint,
  expectTemporaryArtwork,
} from './paint-browser-temporary-tools-fixture.mjs';

export async function verifyTemporaryMouse(page, original) {
  await page.keyboard.down('Alt');
  await expectTemporaryTool(page, 'transform');
  await page.keyboard.up('Alt');
  await expectTemporaryTool(page, 'brush');
  await expectTemporaryArtwork(page, original, 'Idle Alt switching does not edit artwork');

  const from = await temporaryPoint(page);
  const to = await temporaryPoint(page, 380, 200);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.keyboard.down('Alt');
  await expectTemporaryTool(page, 'brush');
  await page.mouse.up();
  await expectTemporaryTool(page, 'transform');
  await page.keyboard.up('Alt');
  await expectTemporaryTool(page, 'brush');
  assert.notEqual(await page.locator('#image').evaluate((canvas) => canvas.toDataURL()), original);
  await page.locator('#undo').click();
  await expectTemporaryArtwork(page, original, 'Deferred Alt preserves a single undoable brush stroke');

  await page.locator('#stage').focus();
  await page.keyboard.down('Alt');
  await expectTemporaryTool(page, 'transform');
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.keyboard.up('Alt');
  await expectTemporaryTool(page, 'transform');
  await page.mouse.up();
  await expectTemporaryTool(page, 'brush');
  await page.locator('#undo').click();
  await expectTemporaryArtwork(page, original, 'Alt release waits for the complete undoable transform');

  await page.locator('#stage').focus();
  await page.keyboard.down('Alt');
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.keyboard.up('Alt');
  await expectTemporaryTool(page, 'transform');
  await page.keyboard.press('Escape');
  await expectTemporaryTool(page, 'brush');
  await page.mouse.up();
  await expectTemporaryArtwork(page, original, 'Escape restores the deferred tool and exact pre-gesture pixels');
}
