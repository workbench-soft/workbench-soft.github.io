import assert from 'node:assert/strict';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';

export async function verifyStackReorder(browser, url, axe) {
  const f = await openStackFixture(browser, url, axe);
  try {
    const original = await f.addTwo();
    const ids = original.layers[0].colorCorrection.records.map((item) => item.id);
    await f.open();
    await f.audit('Adjustment move controls');
    await f.dialog().getByRole('button', { name: 'Move adjustment up' }).click();
    await f.dialog().waitFor({ state: 'hidden' });
    const moved = await f.save();
    assert.deepEqual(
      moved.layers[0].colorCorrection.records.map((item) => item.id),
      ids.slice().reverse(),
    );
    await f.page.locator('#undo').click();
    const undo = await f.save();
    assert.deepEqual(
      undo.layers[0].colorCorrection.records.map((item) => item.id),
      ids,
    );
    await f.page.locator('#redo').click();
    const redo = await f.save();
    assert.deepEqual(
      redo.layers[0].colorCorrection.records.map((item) => item.id),
      ids.slice().reverse(),
    );
    console.log('P25 correction reorder preserves identities, transactions and portable order');
  } finally {
    await f.page.close();
  }
}

export async function verifyStackRemoval(browser, url, axe) {
  const f = await openStackFixture(browser, url, axe);
  try {
    const before = await f.addTwo();
    const ids = before.layers[0].colorCorrection.records.map((item) => item.id);
    await f.open();
    await f.audit('Adjustment remove controls');
    await f.dialog().getByRole('button', { name: 'Remove adjustment' }).click();
    await f.dialog().waitFor({ state: 'hidden' });
    const removed = await f.save();
    assert.equal(removed.layers[0].colorCorrection.records.length, 1);
    assert.equal(removed.layers[0].colorCorrection.records[0].id, ids[0]);
    await f.page.locator('#undo').click();
    const restored = await f.save();
    assert.deepEqual(
      restored.layers[0].colorCorrection.records.map((item) => item.id),
      ids,
    );
    await f.page.locator('#redo').click();
    assert.equal((await f.save()).layers[0].colorCorrection.records.length, 1);
    console.log('P25 correction removal, undo/redo and export passed');
  } finally {
    await f.page.close();
  }
}
