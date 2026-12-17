import { openPanel } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Page } from 'playwright';
import { currentMissionProgressIdentity } from '../src/shared/machine-mission-progress.ts';
import { newCampaignRecord } from '../src/kinetic/campaign-notebook-record.ts';
import { parseProgressBackup } from '../src/kinetic/progress-backup-record.ts';
import { countText } from '../src/components/kinetic/count-text.ts';
import progressEn from '../src/kinetic/i18n/text/progress-panel/en.ts';

/** Matches the English device count the progress line starts with. */
const onDevice = (n: number) => new RegExp('^' + countText('en', n, progressEn.onDevice));
// The line reads "Synchronizing personal progress…" until the device store answers.
const showsOnDevice = (page: Page, n: number) =>
  page.waitForFunction(
    (source) => new RegExp(source).test(document.getElementById('campaign-progress')?.innerText ?? ''),
    onDevice(n).source,
    { timeout: 10_000 },
  );

export async function progressBackupSmoke(page: Page) {
  const context = await page
    .context()
    .browser()!
    .newContext({ acceptDownloads: true, viewport: { width: 1280, height: 800 } });
  try {
    const workshop = await context.newPage();
    const url = new URL(page.url());
    url.search = '?new=1';
    url.hash = '';
    await workshop.goto(url.href);
    const ready = () => workshop.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    await ready();
    const original = workshop.url();
    const count = await workshop.locator('#count').textContent();
    const panel = workshop.locator('#progress-backups-panel');
    await openPanel(workshop, 'inspector');
    await panel.locator('summary').click();
    const identity = (await currentMissionProgressIdentity(-2))!;
    const backup = {
      kind: 'kinetic-personal-progress',
      schemaVersion: 1,
      catalogVersion: 1,
      savedAt: 1,
      token: 'excluded-secret',
      completed: [{ level: -2, identities: [identity], source: 'room-credit' }],
      notebook: [{ ...newCampaignRecord(identity), attempts: 2, completed: true, bestParts: 2 }],
    };
    const upload = async (raw: string) =>
      panel.getByLabel('Import progress', { exact: true }).setInputFiles({
        name: 'progress.json',
        mimeType: 'application/json',
        buffer: Buffer.from(raw),
      });
    await upload(JSON.stringify({ ...backup, schemaVersion: 99 }));
    await panel.getByText(/Unsupported or invalid progress backup/).waitFor();
    assert.equal(await panel.getByRole('button', { name: 'Confirm progress import', exact: true }).count(), 0);
    await upload(JSON.stringify(backup));
    await panel.getByLabel('Progress import preview', { exact: true }).waitFor();
    await showsOnDevice(workshop, 0);
    await panel.getByRole('button', { name: 'Cancel progress import', exact: true }).click();
    await upload(JSON.stringify(backup));
    await panel.getByRole('button', { name: 'Confirm progress import', exact: true }).click();
    await panel.getByText('Progress merged on this device.', { exact: true }).waitFor();
    await showsOnDevice(workshop, 1);
    await workshop.reload();
    await ready();
    await openPanel(workshop, 'inspector');
    await panel.locator('summary').click();
    await upload(JSON.stringify(backup));
    await panel.getByRole('button', { name: 'Confirm progress import', exact: true }).click();
    await panel.getByText('Progress merged on this device.', { exact: true }).waitFor();
    const download = workshop.waitForEvent('download');
    await panel.getByRole('button', { name: 'Export progress', exact: true }).click();
    const raw = await readFile(await (await download).path(), 'utf8');
    const exported = parseProgressBackup(raw);
    assert.equal(exported.completed.length, 1);
    assert.equal(exported.notebook[0].attempts, 2);
    assert.doesNotMatch(raw, /excluded-secret|room-credit|participantId/);
    await panel.getByRole('button', { name: 'Clear progress on this device', exact: true }).click();
    await panel.getByRole('button', { name: 'Keep local progress', exact: true }).click();
    await showsOnDevice(workshop, 1);
    await panel.getByRole('button', { name: 'Clear progress on this device', exact: true }).click();
    await panel.getByRole('button', { name: 'Confirm clear local progress', exact: true }).click();
    await panel.getByText('Local progress cleared.', { exact: true }).waitFor();
    await showsOnDevice(workshop, 0);
    assert.equal(workshop.url(), original);
    assert.equal(await workshop.locator('#count').textContent(), count);
  } finally {
    await context.close();
  }
}
