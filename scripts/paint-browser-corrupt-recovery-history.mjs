import assert from 'node:assert/strict';
import { admissionSnapshot } from './paint-browser-project-admission-state.mjs';

async function seedCorruptHistory(page, fixture) {
  await page.evaluate(async (project) => {
    const { openRecoveryDatabase, runRecoveryTransaction, writeRecoveryProject } =
      await import('/paint/modules/recovery-store.js');
    for (const layer of project.layers) {
      layer.png = await (await fetch(layer.png)).blob();
      if (layer.originalRaster) layer.originalRaster.png = await (await fetch(layer.originalRaster.png)).blob();
    }
    const corrupt = structuredClone(project);
    corrupt.layers[1].png = new Blob([new Uint8Array([0])], { type: 'image/png' });
    const db = await openRecoveryDatabase();
    try {
      const history = { project, baseline: project, undo: [project], redo: [project] };
      const candidates = [
        { ...history, id: 'corrupt-baseline', name: 'Corrupt baseline', baseline: corrupt },
        { ...history, id: 'corrupt-undo', name: 'Corrupt Undo', undo: [project, corrupt] },
        { ...history, id: 'corrupt-redo', name: 'Corrupt Redo', redo: [project, corrupt] },
      ];
      await runRecoveryTransaction(db, 'readwrite', (store) =>
        Promise.all(candidates.map((candidate) => writeRecoveryProject(store, { ...candidate, updated: Date.now() }))),
      );
    } finally {
      db.close();
    }
  }, fixture);
}

export async function verifyCorruptRecoveryHistory(page, fixture, before) {
  await page.waitForFunction(() => document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'));
  const activeId = () => page.evaluate(() => sessionStorage.getItem('paint-recent-project'));
  const id = await activeId();
  assert.ok(id, 'active artwork has a durable project identity');
  await seedCorruptHistory(page, fixture);
  const dialog = page.locator('#recoveryPanel');
  for (const name of ['Corrupt baseline', 'Corrupt Undo', 'Corrupt Redo']) {
    await page.locator('#recentFiles').click();
    const target = dialog.getByRole('button', { name: 'Open ' + name });
    await target.waitFor();
    await target.click();
    await page.waitForFunction(() => /PNG/i.test(document.querySelector('#recentMessage').textContent));
    assert.equal(await dialog.isVisible(), true, 'corrupt historical raster leaves Recent open');
    assert.equal(await target.isVisible(), true, 'corrupt recovery record is retained');
    await dialog.locator('#recentClose').click();
    assert.equal(await activeId(), id, 'failed recovery does not adopt another project identity');
    assert.deepEqual(await admissionSnapshot(page), before, 'failed recovery preserves artwork and both histories');
  }
  console.log('Paint corrupt baseline, Undo and Redo recovery preserve active project and exact artwork');
}
