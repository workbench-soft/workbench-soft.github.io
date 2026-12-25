import assert from 'node:assert/strict';
import { versionedProjects } from './paint-browser-project-versions-fixture.mjs';
import {
  openAdmissionFile,
  prepareCancellationHistory,
  readAdmissionPixels,
  saveAdmissionProject,
} from './paint-browser-project-admission-state.mjs';

const recentId = (page) => page.evaluate(() => sessionStorage.getItem('paint-recent-project'));

/** Opens a layered project, draws 2 strokes, undoes one and waits for the autosave. */
export async function saveCheckpoint(page, url, fileName) {
  // Version three holds a masked layer correction, a second record and a composition correction.
  await openAdmissionFile(page, (await versionedProjects(page))[3], fileName);
  await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
  const original = await readAdmissionPixels(page);
  const { before, later } = await prepareCancellationHistory(page);
  assert.notDeepEqual(before, original, 'the first stroke changes pixels');
  await page.waitForFunction((name) => {
    return document.querySelector('#recoveryStatus').textContent.startsWith(`Saved locally: ${name}.`);
  }, fileName);
  const id = await recentId(page);
  assert.ok(id, 'autosave assigns an identity');
  return { url, id, fileName, original, before, later, project: await saveAdmissionProject(page) };
}

/** Opens that project from Recent after a restart and compares pixels, layers and history. */
export async function reopenCheckpoint(page, url, checkpoint) {
  assert.equal(url, checkpoint.url, 'the local origin survives the restart');
  await page.waitForFunction(
    () => document.querySelector('#recoveryStatus').textContent === 'Select a recent file to continue editing.',
  );
  assert.equal(await recentId(page), null, 'the restarted tab has no prior session state');
  await page.locator('#recentFiles').click();
  await page.getByRole('button', { name: `Open ${checkpoint.fileName}`, exact: true }).click();
  await page.waitForFunction(
    () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
  );
  assert.equal(await recentId(page), checkpoint.id, 'Recent reopens the original durable identity');
  await page.locator('#photoDropHint').waitFor();
  const outline = await page.locator('#viewport').evaluate((element) => getComputedStyle(element).outlineStyle);
  assert.equal(outline, 'dashed');
  assert.deepEqual(await readAdmissionPixels(page), checkpoint.before, 'checkpoint pixels survive restart');
  assert.deepEqual(await saveAdmissionProject(page), checkpoint.project, 'layers, masks and corrections survive');
  await page.locator('#redo').click();
  assert.deepEqual(await readAdmissionPixels(page), checkpoint.later, 'Redo restores the second stroke');
  await page.locator('#undo').click();
  assert.deepEqual(await readAdmissionPixels(page), checkpoint.before, 'Undo restores the checkpoint');
  await page.locator('#undo').click();
  assert.deepEqual(await readAdmissionPixels(page), checkpoint.original, 'Undo restores the original pixels');
}
