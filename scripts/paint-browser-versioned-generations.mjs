import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { source, snapshot, select, sameSource, reloadShared } from './paint-browser-versioned-utils.mjs';

async function reopenCurrent(page, content, serviceOrigin, epoch, current) {
  await page.reload();
  await page.locator('#layerList .layer-row').waitFor();
  await page.addScriptTag({ content });
  await page.evaluate((origin) => window.paintAuthorized.install(origin), serviceOrigin);
  await page.getByRole('button', { name: 'Saved shared projects' }).click();
  const dialog = page.getByRole('dialog', { name: 'Saved shared projects' });
  const row = dialog.locator('li').filter({ hasText: `Saved version ${epoch}; current version ${current}.` });
  await row.getByRole('button', { name: 'Open current shared project' }).click();
  await row.getByRole('button', { name: 'Open current version', exact: true }).click();
  await dialog.waitFor({ state: 'hidden' });
  await waitRoomSaved(page);
}

export async function verifyVersionedGenerations({ owner, editor, content, serviceOrigin }) {
  const original = await source(owner),
    previous = await snapshot(owner);
  await select(editor, 'Pattern');
  await editor.context().setOffline(true);
  await editor.waitForFunction(() => window.paintAuthorized.status()?.connection === 'offline');
  await draw(editor, '#112233', { x: 2, y: 55 }, { x: 20, y: 55 });
  await editor.waitForFunction(() => {
    const s = window.paintAuthorized.status();
    return s?.localReady && s.pendingOperations > 0;
  });
  const offline = await digest(editor),
    oldRecord = (await editor.evaluate(() => window.paintAuthorized.records()))[0];
  await owner.getByRole('button', { name: 'Project versions' }).click();
  const dialog = owner.getByRole('dialog', { name: 'Shared project versions' });
  await dialog.getByRole('button', { name: 'Save a checkpoint', exact: true }).click();
  await dialog.getByRole('button', { name: 'Save checkpoint and reset undo history' }).click();
  await dialog.waitFor({ state: 'hidden' });
  await waitRoomSaved(owner);
  const checkpoint = await snapshot(owner);
  assert.equal(checkpoint.epoch, previous.epoch + 1);
  assert.equal(checkpoint.operations.length, 0);
  assert.deepEqual(await source(owner), original, 'Checkpoint preserves exact pixels, stable IDs and editable objects');
  assert.equal(await owner.locator('#undo').isDisabled(), true, 'New generation has an explicit fresh undo history');
  await editor.context().setOffline(false);
  await editor.waitForFunction(
    async (epoch) => (await window.paintAuthorized.records()).some((record) => record.latestEpoch === epoch),
    checkpoint.epoch,
  );
  assert.equal(await digest(editor), offline, 'Rejected old-epoch pixels remain available for export');
  const preserved = (await editor.evaluate(() => window.paintAuthorized.records())).find(
    (record) => record.id === oldRecord.id,
  );
  assert.equal(preserved.rejected, 'commit');
  assert.ok(preserved.pending > 0);
  await reopenCurrent(editor, content, serviceOrigin, previous.epoch, checkpoint.epoch);
  assert.deepEqual(await sameSource(owner, editor), original);
  const records = await editor.evaluate(() => window.paintAuthorized.records());
  assert.ok(
    records.some((record) => record.id === oldRecord.id && record.pending > 0 && record.epoch === previous.epoch),
  );
  assert.ok(
    records.some((record) => record.id !== oldRecord.id && record.epoch === checkpoint.epoch && !record.pending),
  );
  await reloadShared(owner, content, serviceOrigin);
  assert.deepEqual(await source(owner), original);
  await owner.locator('#upscale').click();
  const upscale = owner.locator('#upscaleDialog');
  await upscale.locator('#upscaleModel').selectOption('general');
  await upscale.locator('#upscaleFactor').selectOption('2');
  await upscale.locator('#upscaleStart').click();
  await upscale.locator('#upscaleUse').waitFor();
  owner.once('dialog', (confirmation) => confirmation.accept());
  await upscale.locator('#upscaleUse').click();
  await upscale.waitFor({ state: 'hidden' });
  await waitRoomSaved(owner);
  const resized = await snapshot(owner);
  assert.equal(resized.epoch, checkpoint.epoch + 1);
  assert.deepEqual(resized.header, { version: 1, width: 160, height: 120 });
  assert.equal(resized.operations.length, 0);
  assert.equal(resized.layers.length, 1);
  const expected = await source(owner);
  await editor.waitForFunction(
    async (epoch) => (await window.paintAuthorized.records()).some((record) => record.latestEpoch === epoch),
    resized.epoch,
  );
  await reopenCurrent(editor, content, serviceOrigin, checkpoint.epoch, resized.epoch);
  assert.deepEqual(await sameSource(owner, editor), expected);
  await reloadShared(owner, content, serviceOrigin);
  assert.deepEqual(await source(owner), expected);
  assert.equal(await owner.locator('#undo').isDisabled(), true);
  return { source: expected, epoch: resized.epoch };
}
