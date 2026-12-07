import assert from 'node:assert/strict';
import { openStackFixture } from './paint-browser-correction-stack-fixture.mjs';

async function reloadBakedCheckpoint(page, version) {
  const checkpoint = await page.waitForFunction(
    async (expected) => {
      const id = sessionStorage.getItem('paint-recent-project');
      if (!id) return false;
      const { openRecoveryDatabase, runRecoveryTransaction } = await import('/paint/modules/recovery-store.js');
      const db = await openRecoveryDatabase();
      try {
        const record = await runRecoveryTransaction(db, 'readonly', (store) => store.get(id));
        if (!record || record.project.version !== 1 || record.undo.at(-1)?.version !== expected) return false;
        return document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:') && id;
      } finally {
        db.close();
      }
    },
    version,
    { polling: 100 },
  );
  const id = await checkpoint.jsonValue();
  await checkpoint.dispose();
  await page.reload();
  await page.waitForFunction(
    () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
  );
  assert.equal(await page.evaluate(() => sessionStorage.getItem('paint-recent-project')), id);
}

export async function verifyBakeRecovery(browser, url, axe) {
  for (const [target, version] of [['layer', 2], ['composition', 3]]) {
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
      assert.equal(restored.layers[0].png, before.layers[0].png);
      assert.equal(restored.layers[0].layerKey, before.layers[0].layerKey);
      assert.deepEqual(restored.layers[0].colorCorrection, before.layers[0].colorCorrection);
      assert.deepEqual(restored.compositionCorrection, before.compositionCorrection);
      assert.deepEqual(await f.pixel(120, 30), adjusted);
      await f.page.locator('#redo').click();
      const reapplied = await f.save();
      assert.equal(reapplied.version, 1);
      assert.equal(reapplied.layers[0].png, baked.layers[0].png);
      assert.deepEqual(await f.pixel(120, 30), adjusted);
    } finally {
      await f.page.close();
    }
  }
  console.log('P25 bake recovery retains current raster and editable pre-bake history across reload');
}
