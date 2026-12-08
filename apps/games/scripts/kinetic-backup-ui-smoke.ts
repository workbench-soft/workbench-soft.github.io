import { openPanel } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Page } from 'playwright';
import { parseBackup } from '../src/shared/machine-blueprint-backup.ts';
import { openLocalProjects } from './kinetic-local-project-support.ts';

export async function backupUiSmoke(page: Page) {
  const context = await page.context().browser()!.newContext({ acceptDownloads: true });
  try {
    const workshop = await context.newPage();
    const fresh = new URL(page.url());
    fresh.search = '?new=1';
    fresh.hash = '';
    await workshop.goto(fresh.href);
    const connected = () =>
      workshop.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    await connected();
    const original = workshop.url();
    const count = await workshop.locator('#count').textContent();
    const panel = workshop.locator('#blueprint-backups-panel');
    await openPanel(workshop, 'inspector');
    await panel.locator('summary').click();
    await panel.getByLabel('Backup name').fill('Recovery fixture');
    await panel.getByRole('button', { name: 'Save blueprint' }).click();
    await panel.getByText('Blueprint saved on this device.').waitFor();
    const download = workshop.waitForEvent('download');
    await panel.getByRole('button', { name: 'Export JSON' }).click();
    const file = await download;
    const raw = await readFile(await file.path(), 'utf8');
    const backup = parseBackup(raw);
    assert.equal(backup.name, 'Recovery fixture');
    await panel.getByLabel('Import blueprint', { exact: true }).setInputFiles({
      name: 'restored.kinetic.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ ...backup, name: 'Imported fixture' })),
    });
    await panel.getByRole('img', { name: 'Imported fixture blueprint preview', exact: true }).waitFor();
    assert.equal(await panel.locator('li').count(), 1, 'Validation preview does not save the imported blueprint');
    await panel.getByRole('button', { name: 'Import as separate backup', exact: true }).click();
    await panel.getByText('Imported as a separate local backup.').waitFor();
    const projects = await openLocalProjects(workshop);
    await projects
      .getByRole('combobox')
      .locator('option')
      .filter({ hasText: 'Imported fixture' })
      .waitFor({ state: 'attached' });
    const imported = panel.locator('li').filter({ hasText: 'Imported fixture' });
    workshop.once('dialog', (dialog) => void dialog.accept());
    await imported.getByRole('button', { name: 'Open in new workshop' }).click();
    await workshop.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
    await connected();
    assert.equal(await workshop.locator('#count').textContent(), count);
    assert.equal(await workshop.locator('#victory').isVisible(), false);
    await workshop.reload();
    await connected();
    assert.equal(await workshop.locator('#count').textContent(), count);
    await workshop.goto(original);
    await connected();
    assert.equal(await workshop.locator('#count').textContent(), count);
  } finally {
    await context.close();
  }
}
