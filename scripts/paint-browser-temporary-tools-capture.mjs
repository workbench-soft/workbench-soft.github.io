import assert from 'node:assert/strict';
import {
  expectTemporaryTool,
  temporaryPoint,
  expectTemporaryArtwork,
} from './paint-browser-temporary-tools-fixture.mjs';

export async function verifyTemporaryCapture(page, original) {
  await page.evaluate(() => {
    window.paintTemporaryCapture = { pointer: null, lost: [] };
    document.addEventListener('gotpointercapture', (event) => {
      window.paintTemporaryCapture.pointer = { id: event.pointerId, target: event.target.id };
    });
    document.addEventListener('lostpointercapture', (event) => {
      window.paintTemporaryCapture.lost.push({ id: event.pointerId, trusted: event.isTrusted });
    });
  });
  const from = await temporaryPoint(page);
  const to = await temporaryPoint(page, 380, 200);
  await page.locator('#stage').focus();
  await page.keyboard.down('Alt');
  await expectTemporaryTool(page, 'transform');
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.keyboard.up('Alt');
  await expectTemporaryTool(page, 'transform');
  await page.evaluate(() => {
    const { id, target } = window.paintTemporaryCapture.pointer;
    const owner = document.getElementById(target);
    if (!owner.hasPointerCapture(id)) throw new Error('Expected an actual captured gesture');
    // Release the browser capture; suppress one subsequent move so hover cannot repair cleanup.
    document.addEventListener('pointermove', (event) => event.stopImmediatePropagation(), {
      once: true,
      capture: true,
    });
    owner.releasePointerCapture(id);
  });
  await page.mouse.move(to.x + 1, to.y);
  await page.waitForFunction(() => window.paintTemporaryCapture.lost.length > 0);
  assert.equal(await page.evaluate(() => window.paintTemporaryCapture.lost.at(-1).trusted), true);
  await expectTemporaryTool(page, 'brush');
  await expectTemporaryArtwork(page, original, 'Lost capture restores the tool without another hover or key event');
  await page.mouse.up();
  await expectTemporaryArtwork(page, original, 'Late pointerup cannot commit the canceled gesture');
}
