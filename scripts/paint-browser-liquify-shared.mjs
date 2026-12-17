import assert from 'node:assert/strict';

function raster(page) {
  return page
    .locator('#image')
    .evaluate((canvas) => [...canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data]);
}

export async function verifyLiquifyUnavailableInRoom(page, roomSnapshot) {
  const before = await raster(page);
  const room = await roomSnapshot();
  await page.locator('#liquify').click();
  await page.getByRole('status').filter({ hasText: 'Open a local project to use Liquify.' }).waitFor();
  assert.equal(await page.getByRole('dialog', { name: 'Liquify' }).count(), 0);
  assert.deepEqual(await raster(page), before);
  const after = await roomSnapshot();
  assert.equal(after.status.revision, room.status.revision);
  assert.equal(after.commits, room.commits);
  assert.equal(after.rasterOperations, room.rasterOperations);

  const requestedPreview = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .some(({ name }) => new URL(name).pathname.endsWith('/liquify-preview-session.js')),
  );
  assert.equal(requestedPreview, false, 'Room admission does not load the local preview runtime');
}

export async function verifyLiquifyAfterLeaving(page) {
  const before = await raster(page);
  await page.locator('#liquify').click();
  const dialog = page.getByRole('dialog', { name: 'Liquify' });
  await dialog.getByRole('application', { name: 'Image to reshape' }).locator('canvas').waitFor();
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await dialog.waitFor({ state: 'detached' });
  assert.deepEqual(await raster(page), before, 'Cancel after returning to the local project preserves pixels');
}
