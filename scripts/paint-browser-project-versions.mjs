import assert from 'node:assert/strict';
import { bootstrapPaintPage } from './paint-browser-bootstrap.mjs';
import { drag } from './paint-browser-move.mjs';
import {
  openAdmissionFile,
  readAdmissionPixels,
  saveAdmissionProject,
} from './paint-browser-project-admission-state.mjs';
import { seedRecoveryRecord, versionedProjects, withoutDefaults } from './paint-browser-project-versions-fixture.mjs';
import { steps } from './paint-browser-recovery-damaged-fixture.mjs';
import { savedSteps } from './paint-browser-recovery-durable-record.mjs';

const recentStatus = 'Recent project opened with its edit history.';

async function openRecord(page, id) {
  await page.reload();
  // The editor first reopens the last project, and ignores Open until that ends.
  await page.locator('#status', { hasText: recentStatus }).waitFor();
  await page.locator('#recentFiles').click();
  // The list redraws once it has loaded, and a click during that redraw is lost.
  await page.waitForFunction(() => document.querySelector('#recentMessage')?.textContent === '');
  await page
    .locator('#recoveryPanel')
    .getByRole('button', { name: /^Open / })
    .and(page.locator(`[data-project="${id}"]`))
    .click();
  await page.locator('#recoveryStatus', { hasText: `Saved locally: ${id}.` }).waitFor();
  await page.locator('#status', { hasText: recentStatus }).waitFor();
}

async function assertArtwork(page, project, pixels, label) {
  assert.deepEqual(await saveAdmissionProject(page), project, label + ': layers, masks and corrections');
  if (pixels) assert.deepEqual(await readAdmissionPixels(page), pixels, label + ': pixels');
}

async function verifyRecord(page, id, { file, opened: project }, pixels) {
  const history = steps(project);
  await seedRecoveryRecord(page, id, { project: file, ...steps(file) });
  await openRecord(page, id);
  await assertArtwork(page, project, pixels, id);
  for (const [button, expected] of [
    ['#undo', history.undo],
    ['#redo', project],
    ['#redo', history.redo],
    ['#undo', project],
  ]) {
    await page.locator(button).click();
    await assertArtwork(page, expected, expected === project && pixels, id + ' ' + button);
  }
  // The first edit rewrites the older record in the current storage form.
  await page.locator('[data-tool="brush"]').click();
  await page.locator('#size').fill('4');
  // Two strokes give three Undo steps, a count that no earlier autosave of this record has.
  for (const y of [16, 22]) await drag(page, { x: 5, y }, { x: 32, y });
  const edited = [await saveAdmissionProject(page), await readAdmissionPixels(page)];
  assert.notDeepEqual(edited[1], pixels, id + ' stroke changes the artwork');
  await savedSteps(page, 3, 0);
  await page.reload();
  await page.locator('#status', { hasText: recentStatus }).waitFor();
  await assertArtwork(page, ...edited, id + ' after the rewrite');
  for (let i = 0; i < 2; i++) await page.locator('#undo').click();
  await assertArtwork(page, project, pixels, id + ' Undo after the rewrite');
}

// W04.6: each project version opens exactly from a file and from a record of an older editor.
export async function verifyProjectVersions(browser, url) {
  const { page, errors } = await bootstrapPaintPage(browser, url);
  try {
    const seen = [];
    for (const [version, project] of Object.entries(await versionedProjects(page))) {
      const name = `version-${version}.paint.json`;
      await openAdmissionFile(page, project, name);
      await page.locator('#recoveryStatus', { hasText: `Saved locally: ${name}.` }).waitFor();
      const pixels = await readAdmissionPixels(page);
      for (const other of seen) assert.notDeepEqual(pixels, other, 'Each version renders its own corrections');
      seen.push(pixels);
      const opened = await saveAdmissionProject(page);
      assert.deepEqual(withoutDefaults(opened), project, name + ' keeps layers, masks and corrections');
      await verifyRecord(page, `record-${version}`, { file: project, opened }, pixels);
    }
    assert.deepEqual(errors, []);
    console.log('Project versions 1, 2 and 3 reopen exactly from files and older recovery records');
  } finally {
    await page.close();
  }
}
