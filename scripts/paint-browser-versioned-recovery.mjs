import assert from 'node:assert/strict';
import { digest, draw } from './paint-browser-collaboration-utils.mjs';
import { waitRoomSaved } from './paint-browser-authenticated-ui.mjs';
import { source, snapshot, select } from './paint-browser-versioned-utils.mjs';
import { waitVersionedQuarantine } from './paint-browser-versioned-state.mjs';
import { verifyVersionedExportRecovery } from './paint-browser-versioned-export-recovery.mjs';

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
    const pendingRecord = (await owner.evaluate(() => window.paintAuthorized.records())).find(
      (record) => record.pending > 0,
    );
    assert.ok(pendingRecord);
    assert.equal(pending.kind, 'result');
    await select(editor, layer.name);
    await draw(editor, '#e53377', { x: 80, y: 100 }, { x: 110, y: 100 });
    await waitRoomSaved(editor);
    release();
    await waitVersionedQuarantine(owner, {
      id: pendingRecord.id,
      epoch: pendingRecord.epoch,
      pending: pendingRecord.pending,
    });
    const records = await owner.evaluate(() => window.paintAuthorized.records());
    const record = records.find((record) => record.id === pendingRecord.id);
    assert.equal(record.rejected, 'commit');
    assert.ok(record.pending > 0);
    assert.equal(record.pending, pendingRecord.pending);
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
    await verifyVersionedExportRecovery({ owner, editor, content, serviceOrigin, record, recovery, peer });
  } finally {
    release();
    await owner.context().unroute(pattern, route);
  }
}
