import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Page } from 'playwright';
import { parseBackup } from '../src/shared/machine-blueprint-backup.ts';
import { openPanel } from './kinetic-panel-smoke-support.ts';
import { openLocalProjects } from './kinetic-local-project-support.ts';

export async function openFragmentBackups(page: Page) {
  await openPanel(page, 'inspector');
  const panel = page.locator('#blueprint-backups-panel');
  const details = panel.locator('details').first();
  if ((await details.getAttribute('open')) === null) await details.locator('summary').click();
  return panel;
}

export async function fragmentBackupRoundTrip(page: Page, name: string) {
  const panel = await openFragmentBackups(page);
  await panel.getByLabel('Backup name', { exact: true }).fill(name);
  await panel.getByRole('button', { name: 'Save blueprint', exact: true }).click();
  await panel.getByText('Blueprint saved on this device.', { exact: true }).waitFor();
  const row = panel.locator('li').filter({ hasText: name });
  const downloaded = page.waitForEvent('download');
  await row.getByRole('button', { name: 'Export JSON', exact: true }).click();
  const download = await downloaded,
    raw = await readFile(await download.path(), 'utf8');
  if (process.env.KINETIC_SCREENSHOT_DIR)
    await download.saveAs(process.env.KINETIC_SCREENSHOT_DIR + '/w07-fragment-100.kinetic.json');
  const backup = parseBackup(raw);
  assert.equal(backup.name, name);
  page.once('dialog', (dialog) => void dialog.accept());
  await row.getByRole('button', { name: 'Remove backup', exact: true }).click();
  await panel.getByText('Local backup removed.', { exact: true }).waitFor();
  assert.equal(await panel.locator('li').count(), 0, 'The downloaded file is the only remaining recovery copy');
  await panel
    .getByLabel('Import blueprint', { exact: true })
    .setInputFiles({ name: 'chain.kinetic.json', mimeType: 'application/json', buffer: Buffer.from(raw) });
  await panel.getByRole('img', { name: name + ' blueprint preview', exact: true }).waitFor();
  assert.equal(await panel.locator('li').count(), 0, 'Preview alone does not save or replace the room');
  await panel.getByRole('button', { name: 'Import as separate backup', exact: true }).click();
  await panel.getByText('Imported as a separate local backup.', { exact: true }).waitFor();
  page.once('dialog', (dialog) => void dialog.accept());
  const originalRoom = new URL(page.url()).searchParams.get('room');
  await row.getByRole('button', { name: 'Open in new workshop', exact: true }).click();
  await page.waitForURL((url) => {
    const room = url.searchParams.get('room');
    return room !== originalRoom && room?.startsWith('p-') === true;
  });
  return backup;
}

export async function exportedLocalFragment(page: Page) {
  const panel = await openLocalProjects(page);
  const row = panel
    .locator('li')
    .filter({ has: page.getByRole('button', { name: 'Current local project', exact: true }) });
  const downloaded = page.waitForEvent('download');
  await row.getByRole('button', { name: 'Export project', exact: true }).click();
  return parseBackup(await readFile(await (await downloaded).path(), 'utf8')).design;
}
