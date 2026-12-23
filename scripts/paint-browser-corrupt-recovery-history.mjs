import assert from 'node:assert/strict';
import { admissionSnapshot, saveAdmissionProject } from './paint-browser-project-admission-state.mjs';
import { seedCorruptHistory, steps } from './paint-browser-recovery-damaged-fixture.mjs';
import { durableRecord } from './paint-browser-recovery-durable-record.mjs';

const records = [
  { id: 'corrupt-baseline', name: 'Corrupt baseline' },
  { id: 'corrupt-undo', name: 'Corrupt Undo' },
  { id: 'corrupt-redo', name: 'Corrupt Redo' },
];

// W04.3: the readable steps continue as a new project and the damaged record stays exactly as it was.
async function verifyDamagedRecord(page, { id, name }, project) {
  await page.reload();
  await page.locator('#layerList .layer-row').first().waitFor();
  const damaged = await durableRecord(page, id);
  await page.locator('#recentFiles').click();
  await page
    .locator('#recoveryPanel')
    .getByRole('button', { name: `Open ${name}`, exact: true })
    .click();
  await page.locator('#status', { hasText: 'Some edit history was damaged.' }).waitFor();
  const saved = () =>
    page.locator('#recoveryStatus', { hasText: `Saved locally: ${name} (2).` }).waitFor({ timeout: 15000 });
  const check = async () => {
    const { undo, redo } = steps(project);
    assert.deepEqual(await saveAdmissionProject(page), project, name + ' opens the exact artwork');
    for (const [button, expected] of [
      ['#undo', undo],
      ['#redo', project],
      ['#redo', redo],
      ['#undo', project],
    ]) {
      await page.locator(button).click();
      assert.deepEqual(await saveAdmissionProject(page), expected, name + ' keeps each readable step');
    }
    assert.equal(await page.locator('#undo').isEnabled(), true);
  };
  await saved();
  await check();
  await saved();
  assert.notEqual(await page.evaluate(() => sessionStorage.getItem('paint-recent-project')), id);
  assert.deepEqual(await durableRecord(page, id), damaged, name + ' record is unchanged');
  await page.reload();
  await page.locator('#status', { hasText: 'Recent project opened with its edit history.' }).waitFor();
  await check();
}

export async function verifyCorruptRecoveryHistory(page, fixture, before) {
  const context = await page
    .context()
    .browser()
    .newContext({ viewport: { width: 1280, height: 900 } });
  try {
    for (const record of records) {
      const tab = await context.newPage();
      await tab.goto(page.url());
      if (record === records[0]) await seedCorruptHistory(tab, fixture);
      await verifyDamagedRecord(tab, record, fixture);
      await tab.close();
    }
  } finally {
    await context.close();
  }
  assert.deepEqual(await admissionSnapshot(page), before, 'the open artwork is unchanged');
  console.log('Paint opens intact artwork beside a damaged baseline, Undo or Redo and keeps the damaged record');
}
