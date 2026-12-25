import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';
import { assertSamePng } from './paint-browser-png-pixels.mjs';

async function reloadBakedCheckpoint(page, version) {
  const deadline = Date.now() + 15_000;
  let id;
  while (Date.now() < deadline) {
    id = await page.evaluate(async (expected) => {
      const current = sessionStorage.getItem('paint-recent-project');
      if (!current) return false;
      const { openRecoveryDatabase, runRecoveryTransaction } = await import('/paint/modules/recovery-store.js');
      const db = await openRecoveryDatabase();
      try {
        const record = await runRecoveryTransaction(db, 'readonly', (store) => store.get(current));
        if (!record || record.project.version !== 1 || record.undo.at(-1)?.version !== expected) return false;
        return document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:') && current;
      } finally {
        db.close();
      }
    }, version);
    if (id) break;
    await delay(100);
  }
  assert.ok(id, 'The exact baked raster and pre-bake history must be durably saved.');
  await page.reload();
  await page.waitForFunction(
    () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
  );
  assert.equal(await page.evaluate(() => sessionStorage.getItem('paint-recent-project')), id);
}

export async function verifyBakeRecovery(browser, url, axe) {
  for (const [target, version] of [
    ['layer', 2],
    ['composition', 3],
  ]) {
    const f = await openStackFixture(browser, url, axe);
    try {
      await f.page.locator('#colorCorrectionTarget').selectOption(target);
      await f.open();
      await f.editExposure(0.5);
      const before = await f.save();
      const adjusted = await f.pixel(120, 30);
      await f.open();
      await f.dialog().getByRole('button', { name: 'Bake adjustments', exact: true }).click();
      await f.dialog().getByRole('button', { name: 'Bake now', exact: true }).click();
      await f.dialog().waitFor({ state: 'hidden' });
      const baked = await f.save();
      await reloadBakedCheckpoint(f.page, version);
      assert.equal((await f.save()).version, 1);
      assert.deepEqual(await f.pixel(120, 30), adjusted);
      await f.page.locator('#undo').click();
      const restored = await f.save();
      assert.equal(restored.version, version);
      await assertSamePng(f.page, restored.layers[0].png, before.layers[0].png);
      assert.equal(restored.layers[0].layerKey, before.layers[0].layerKey);
      assert.deepEqual(restored.layers[0].colorCorrection, before.layers[0].colorCorrection);
      assert.deepEqual(restored.compositionCorrection, before.compositionCorrection);
      assert.deepEqual(await f.pixel(120, 30), adjusted);
      await f.page.locator('#redo').click();
      const reapplied = await f.save();
      assert.equal(reapplied.version, 1);
      await assertSamePng(f.page, reapplied.layers[0].png, baked.layers[0].png);
      assert.deepEqual(await f.pixel(120, 30), adjusted);
    } finally {
      await f.page.close();
    }
  }
  console.log('P25 bake recovery retains current raster and editable pre-bake history across reload');
}
