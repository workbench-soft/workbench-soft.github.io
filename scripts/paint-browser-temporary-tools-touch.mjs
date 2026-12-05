import {
  expectTemporaryTool,
  temporaryPoint,
  expectTemporaryArtwork,
} from './paint-browser-temporary-tools-fixture.mjs';

export async function verifyTemporaryTouch(page, original) {
  const client = await page.context().newCDPSession(page);
  const touch = async (type, coordinates, modifiers = 0) =>
    client.send('Input.dispatchTouchEvent', {
      type,
      modifiers,
      touchPoints: await Promise.all(
        coordinates.map(async ([x, y, id]) => ({ ...(await temporaryPoint(page, x, y)), id })),
      ),
    });
  try {
    await page.locator('#stage').focus();
    await touch('touchStart', [[300, 300, 1]]);
    await touch('touchMove', [[380, 300, 1]]);
    await page.keyboard.down('Alt');
    await expectTemporaryTool(page, 'brush');
    await touch('touchEnd', [], 1);
    await expectTemporaryTool(page, 'transform');
    await page.keyboard.up('Alt');
    await expectTemporaryTool(page, 'brush');
    await page.locator('#undo').click();
    await expectTemporaryArtwork(page, original, 'Finger completion applies deferred Alt after the stroke');

    await page.locator('#stage').focus();
    await page.keyboard.down('Alt');
    await expectTemporaryTool(page, 'transform');
    await touch('touchStart', [[300, 300, 2]], 1);
    await touch('touchMove', [[380, 300, 2]], 1);
    await page.keyboard.up('Alt');
    await expectTemporaryTool(page, 'transform');
    await touch('touchCancel', []);
    await expectTemporaryTool(page, 'brush');
    await expectTemporaryArtwork(page, original, 'Touch cancellation restores the deferred tool and pixels');
  } finally {
    await client.detach();
  }
}
