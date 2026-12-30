import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import {
  openAdmissionFile,
  readAdmissionPixels,
  saveAdmissionProject,
} from './paint-browser-project-admission-state.mjs';
import {
  abortNextRecoveryWrite,
  durableRecord,
  rejectNextRecoveryMetadataWrite,
} from './paint-browser-recovery-durable-record.mjs';

const saved = (page) =>
  page.waitForFunction(() => document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'));

async function verifyFailure(browser, url, fail) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#layerList .layer-row'));
    const project = await projectAdmissionFixture(page);
    await openAdmissionFile(page, project, 'interrupted-autosave.paint.json');
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    await saved(page);
    const announcement = page.locator('#recoveryAnnouncement');
    if (await announcement.count()) assert.equal(await announcement.textContent(), '');
    const original = await readAdmissionPixels(page);
    const [baseline, recent] = await durableRecord(page);
    assert.equal(baseline.id, recent.id.slice('recent-meta:'.length));
    await page.locator('[data-tool="brush"]').click();
    await page.locator('#size').fill('4');
    await page.locator('#brushFeather').fill('0');
    await fail(page);
    await drag(page, { x: 5, y: 16 }, { x: 32, y: 16 });
    await page.waitForFunction(
      () =>
        document.querySelector('#recoveryStatus').textContent ===
        'Local autosave failed. Save a project file to keep your work.',
    );
    if (await announcement.count()) {
      assert.equal(await announcement.getAttribute('role'), 'status');
      assert.equal(await announcement.textContent(), 'Local autosave failed. Save a project file to keep your work.');
    }
    if (fail === rejectNextRecoveryMetadataWrite)
      assert.equal(await page.evaluate(() => window.paintMetadataFailureAfterProject), true);
    const edited = await readAdmissionPixels(page);
    assert.notDeepEqual(edited, original);
    assert.deepEqual(
      await durableRecord(page),
      [baseline, recent],
      'abort preserves the exact durable draft and Recent metadata',
    );
    assert.match(await page.title(), /^\* /, 'aborted transaction leaves the artwork unsaved');
    assert.equal(await page.locator('#undo').isEnabled(), true);
    const fallback = await saveAdmissionProject(page);
    assert.deepEqual(
      fallback.layers.map((layer) => layer.layerKey),
      project.layers.map((layer) => layer.layerKey),
    );
    assert.notEqual(fallback.layers[1].png, project.layers[1].png, 'editable fallback contains the unsaved stroke');
    await page.locator('#undo').click();
    assert.deepEqual(await readAdmissionPixels(page), original);
    await page.locator('#redo').click();
    assert.deepEqual(await readAdmissionPixels(page), edited);
    await saved(page);
    const [recovered] = await durableRecord(page);
    assert.equal(recovered.id, baseline.id);
    assert.equal(recovered.undo.length, 1);
    assert.notDeepEqual(recovered.project, baseline.project);
    await page.reload();
    await page.waitForFunction(
      () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
    );
    assert.deepEqual(await readAdmissionPixels(page), edited);
    await page.locator('#undo').click();
    assert.deepEqual(await readAdmissionPixels(page), original);
    await page.locator('#redo').click();
    assert.deepEqual(await readAdmissionPixels(page), edited);
    assert.deepEqual(errors, []);
    console.log(
      'Paint recovery preserves the previous durable checkpoint on native write failure and saves subsequent edits',
      fail.name,
    );
  } finally {
    await page.close();
  }
}

export async function verifyRecoveryWriteFailure(browser, url) {
  for (const fail of [abortNextRecoveryWrite, rejectNextRecoveryMetadataWrite]) await verifyFailure(browser, url, fail);
}
