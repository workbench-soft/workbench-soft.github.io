import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { waitRoomPixels } from './paint-browser-authenticated-ui.mjs';
import { waitVersionedQuarantine } from './paint-browser-versioned-state.mjs';

export async function verifyVersionedExportRecovery({ owner, editor, content, serviceOrigin, record, recovery, peer }) {
  const downloaded = owner.waitForEvent('download');
  await owner.locator('#projectSave').click();
  const saved = JSON.parse(await readFile(await (await downloaded).path(), 'utf8'));
  assert.ok(saved.layers[0].originalRaster, 'Export retains the completed result original for later re-edit');
  await owner.reload();
  await owner.locator('#layerList .layer-row').first().waitFor();
  await owner.addScriptTag({ content });
  await owner.evaluate((origin) => window.paintAuthorized.install(origin), serviceOrigin);
  await owner.getByRole('button', { name: 'Saved shared projects' }).click();
  const dialog = owner.getByRole('dialog', { name: 'Saved shared projects' });
  const recover = dialog.getByRole('button', { name: 'Open cached copy for export' });
  await recover.waitFor();
  assert.equal(await dialog.getByRole('button', { name: /^Reconnect/ }).count(), 0);
  await recover.click();
  await dialog.waitFor({ state: 'hidden' });
  await waitVersionedQuarantine(owner, { id: record.id, epoch: record.epoch, pending: record.pending });
  await waitRoomPixels(owner, recovery);
  await waitRoomPixels(editor, peer);
  assert.equal(await owner.evaluate(() => window.paintAuthorized.status().role), 'viewer');
  const preserved = (await owner.evaluate(() => window.paintAuthorized.records())).find(
    (value) => value.id === record.id,
  );
  assert.equal(preserved.pending, record.pending);
  assert.equal(preserved.epoch, record.epoch);
  assert.equal(preserved.rejected, 'commit');
}
