import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { waitRoomSaved, waitRoomPixels } from './paint-browser-authenticated-ui.mjs';
import { source, snapshot, select } from './paint-browser-versioned-utils.mjs';

export async function verifyVersionedStaleResult({ owner, editor, content, serviceOrigin }) {
  const initial = await source(owner),
    layer = initial.layers[0];
  await select(owner, layer.name);
  await owner.locator('[data-tool="transform"]').click();
  await owner.locator('#snapEnabled').uncheck();
  await owner.locator('#moveAutoSelect').uncheck();
  let release,
    intercepted,
    used = false;
  const held = new Promise((resolve) => {
    intercepted = resolve;
  });
  const resume = new Promise((resolve) => {
    release = resolve;
  });
  const pattern = serviceOrigin + '/v1/rooms/*/assets/*';
  const route = async (request) => {
    if (!used && request.request().method() === 'PUT') {
      used = true;
      intercepted();
      await resume;
    }
    await request.continue().catch(() => {});
  };
  await owner.context().route(pattern, route);
  try {
    await owner.locator('#stage').focus();
    await owner.keyboard.press('Shift+ArrowRight');
    let timer;
    try {
      await Promise.race([
        held,
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('Result asset PUT was not reached')), 15000);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
    await owner.waitForFunction(() => {
      const s = window.paintAuthorized.status();
      return s?.localReady && s.pendingOperations > 0;
    });
    const pending = (await snapshot(owner)).operations.at(-1);
    assert.equal(pending.kind, 'result');
    await select(editor, layer.name);
    await draw(editor, '#e53377', { x: 80, y: 100 }, { x: 110, y: 100 });
    await waitRoomSaved(editor);
    release();
    await owner.waitForFunction(() => {
      const s = window.paintAuthorized.status();
      return s?.error === 'commit' && s.localReady && s.pendingOperations > 0;
    });
    const records = await owner.evaluate(() => window.paintAuthorized.records());
    assert.equal(records[0].rejected, 'commit');
    assert.ok(records[0].pending > 0);
    const canonical = await editor.evaluate(() => window.paintAuthorized.serverDocument());
    assert.ok(
      !canonical.operations.some((operation) => operation.id === pending.id),
      'Stale prepared result never overwrites canonical peer pixels',
    );
    assert.ok(
      (await snapshot(owner)).operations.some((operation) => operation.id === pending.id),
      'Rejected immutable result remains in the recovery document',
    );
    assert.equal(await owner.locator('#undo').isDisabled(), true);
    assert.equal(await owner.locator('#layerAdd').isDisabled(), true);
    const recovery = await digest(owner),
      peer = await digest(editor);
    assert.notEqual(recovery, peer);
    const downloaded = owner.waitForEvent('download');
    await owner.locator('#projectSave').click();
    const saved = JSON.parse(await readFile(await (await downloaded).path(), 'utf8'));
    assert.ok(saved.layers[0].originalRaster, 'Export retains the completed result original for later re-edit');
    await owner.reload();
    await owner.locator('#layerList .layer-row').waitFor();
    await owner.addScriptTag({ content });
    await owner.evaluate((origin) => window.paintAuthorized.install(origin), serviceOrigin);
    await owner.getByRole('button', { name: 'Saved shared projects' }).click();
    const dialog = owner.getByRole('dialog', { name: 'Saved shared projects' });
    assert.equal(await dialog.getByRole('button', { name: /^Reconnect/ }).count(), 0);
    await dialog.getByRole('button', { name: 'Open cached copy for export' }).click();
    await dialog.waitFor({ state: 'hidden' });
    await waitRoomPixels(owner, recovery);
    await waitRoomPixels(editor, peer);
    assert.equal(await owner.evaluate(() => window.paintAuthorized.status().role), 'viewer');
    assert.equal((await owner.evaluate(() => window.paintAuthorized.records()))[0].pending, records[0].pending);
  } finally {
    release();
    await owner.context().unroute(pattern, route);
  }
}
