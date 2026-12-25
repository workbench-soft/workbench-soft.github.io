import assert from 'node:assert/strict';
import { storedPng } from './paint-browser-engine-steps.mjs';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import {
  openAdmissionFile,
  prepareCancellationHistory,
  readAdmissionPixels,
  saveAdmissionProject,
} from './paint-browser-project-admission-state.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';

async function rejectNextBlobWrite(page) {
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, ...args) {
      if (
        this.transaction.db.name === 'workbench-paint-recovery' &&
        this.name === 'drafts' &&
        value.project?.layers.some((layer) => layer.png instanceof Blob)
      ) {
        IDBObjectStore.prototype.put = put;
        window.paintBlobWriteRejected = true;
        throw new DOMException('Error preparing Blob/File data to be stored in object store', 'UnknownError');
      }
      return put.call(this, value, ...args);
    };
  });
}

function assertBufferSnapshots(draft) {
  assert.equal(draft.undo.length, 1);
  assert.equal(draft.redo.length, 1);
  for (const snapshot of [draft.project, draft.baseline, ...draft.undo, ...draft.redo]) {
    assert.equal(snapshot.layers.length, 2);
    for (const layer of snapshot.layers) assert.equal(layer.png[0], 'ArrayBuffer');
    assert.equal(snapshot.layers[0].originalRaster.png[0], 'ArrayBuffer');
  }
}

const saved = (page) =>
  page.waitForFunction(() => document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'));

export async function verifyRecoveryBlobFallback(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    const project = await projectAdmissionFixture(page);
    await openAdmissionFile(page, project, 'blob-fallback.paint.json');
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    await saved(page);
    const original = await readAdmissionPixels(page);
    const [initial] = await durableRecord(page);
    // A private WebKit window rejects each Blob itself, so the fallback runs there without help.
    const real = storedPng === 'arrayBuffer';
    assert.equal(initial.project.layers[0].png[0], real ? 'ArrayBuffer' : 'Blob');
    if (!real) await rejectNextBlobWrite(page);
    const { before, later } = await prepareCancellationHistory(page);
    if (!real) await page.waitForFunction(() => window.paintBlobWriteRejected === true);
    await saved(page);
    const [draft, metadata] = await durableRecord(page);
    assert.equal(draft.id, initial.id);
    assert.equal(metadata.name, 'blob-fallback.paint.json');
    assertBufferSnapshots(draft);
    const portable = await saveAdmissionProject(page);
    await page.reload();
    await page.waitForFunction(
      () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
    );
    assert.equal(await page.evaluate(() => sessionStorage.getItem('paint-recent-project')), draft.id);
    assert.deepEqual(await readAdmissionPixels(page), before);
    const recovered = await saveAdmissionProject(page);
    assert.deepEqual(recovered.layers[0].originalRaster, portable.layers[0].originalRaster);
    assert.deepEqual(
      recovered.layers.map((layer) => layer.layerKey),
      portable.layers.map((layer) => layer.layerKey),
    );
    await page.locator('#undo').click();
    assert.deepEqual(await readAdmissionPixels(page), original);
    await page.locator('#redo').click();
    assert.deepEqual(await readAdmissionPixels(page), before);
    await page.locator('#redo').click();
    assert.deepEqual(await readAdmissionPixels(page), later);
    assert.deepEqual(errors, []);
    console.log('Paint native Blob write fallback preserves retained originals and exact history after reload');
  } finally {
    await page.close();
  }
}
