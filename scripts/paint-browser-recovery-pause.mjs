import assert from 'node:assert/strict';
import { projectAdmissionFixture } from './paint-browser-project-admission-fixture.mjs';
import {
  openAdmissionFile,
  prepareCancellationHistory,
  readAdmissionPixels,
} from './paint-browser-project-admission-state.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';

const saved = (page) =>
  page.waitForFunction(() => document.querySelector('#recoveryStatus').textContent.startsWith('Saved locally:'));

async function openRecoverySettings(page) {
  await page.locator('#recentFiles').click();
  const dialog = page.locator('#recoveryPanel');
  const checkbox = dialog.getByRole('checkbox', { name: 'Automatically save projects locally' });
  await checkbox.waitFor();
  assert.equal(await checkbox.getAttribute('aria-describedby'), 'recoveryGuide');
  const guide = dialog.locator('#recoveryGuide');
  assert.equal(await guide.isVisible(), true);
  assert.match(await guide.textContent(), /Pausing keeps existing projects; save a project file to keep new edits/);
  return checkbox;
}

async function setAutosave(page, enabled) {
  const checkbox = await openRecoverySettings(page);
  assert.equal(await checkbox.isChecked(), !enabled);
  await checkbox.focus();
  await page.keyboard.press('Space');
  assert.equal(await checkbox.isChecked(), enabled);
  assert.equal(await page.evaluate(() => localStorage.getItem('paint-local-recovery')), enabled ? 'on' : 'off');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement?.id === 'recentFiles');
}

export async function verifyRecoveryPause(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(url);
    await page.locator('#layerList .layer-row').first().waitFor();
    await openAdmissionFile(page, await projectAdmissionFixture(page), 'paused-recovery.paint.json');
    await page.waitForFunction(() => document.querySelector('#status').textContent === 'Layered project opened.');
    await saved(page);
    const initial = await readAdmissionPixels(page);
    const durable = await durableRecord(page);
    assert.ok(durable[0] && durable[1]);
    await setAutosave(page, false);
    assert.match(await page.locator('#recoveryStatus').textContent(), /Autosave paused/);
    await page.reload();
    await page.waitForFunction(
      () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
    );
    const pausedStatus = 'Autosave paused. Existing recent projects are retained.';
    assert.equal(await page.locator('#recoveryStatus').textContent(), pausedStatus);
    assert.deepEqual(await readAdmissionPixels(page), initial);
    const paused = await openRecoverySettings(page);
    assert.equal(await paused.isChecked(), false);
    await page.keyboard.press('Escape');
    const { before, later } = await prepareCancellationHistory(page);
    assert.notDeepEqual(before, initial);
    assert.deepEqual(await durableRecord(page), durable);
    assert.equal(await page.locator('#recoveryStatus').textContent(), pausedStatus);
    await setAutosave(page, true);
    await saved(page);
    const [record, metadata] = await durableRecord(page);
    assert.equal(record.id, durable[0].id);
    assert.deepEqual(metadata, durable[1]);
    assert.equal(record.undo.length, 1);
    assert.equal(record.redo.length, 1);
    await page.reload();
    await page.waitForFunction(
      () => document.querySelector('#status').textContent === 'Recent project opened with its edit history.',
    );
    assert.deepEqual(await readAdmissionPixels(page), before);
    await page.locator('#undo').click();
    assert.deepEqual(await readAdmissionPixels(page), initial);
    await page.locator('#redo').click();
    assert.deepEqual(await readAdmissionPixels(page), before);
    await page.locator('#redo').click();
    assert.deepEqual(await readAdmissionPixels(page), later);
    await saved(page);
    await setAutosave(page, false);
    await page.evaluate(() => sessionStorage.removeItem('paint-recent-project'));
    await page.reload();
    await page.waitForFunction(
      (status) => document.querySelector('#recoveryStatus').textContent === status,
      pausedStatus,
    );
    assert.deepEqual(errors, []);
    console.log('Paint recovery pause preserves saved projects and resumes exact edited history after reload');
  } finally {
    await page.close();
  }
}
