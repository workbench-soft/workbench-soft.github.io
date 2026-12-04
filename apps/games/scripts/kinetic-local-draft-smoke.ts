import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Page } from 'playwright';
import { parseBackup } from '../src/shared/machine-blueprint-backup.ts';
import {
  localReady,
  localSaved,
  newLocalProject,
  openLocalProjects,
  placeLocalBall,
} from './kinetic-local-project-support.ts';
import { localDraftFaultSmoke } from './kinetic-local-draft-fault-smoke.ts';
import { localGroupSmoke } from './kinetic-local-group-smoke.ts';

export async function localDraftSmoke(page: Page) {
  const context = await page
    .context()
    .browser()!
    .newContext({ acceptDownloads: true, viewport: { width: 1280, height: 800 } });
  try {
    const workshop = await context.newPage();
    const errors: string[] = [];
    workshop.on('pageerror', (error) => errors.push(error.message));
    const url = new URL(page.url());
    url.search = '?new=1';
    url.hash = '';
    await workshop.goto(url.href);
    const connected = () =>
      workshop.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    await connected();
    const original = workshop.url();
    const originalCount = await workshop.locator('#count').textContent();
    let sockets = 0;
    workshop.on('websocket', () => sockets++);
    await newLocalProject(workshop, 'Local acceptance');
    const draft = workshop.url();
    const before = Number((await workshop.locator('#count').textContent())?.split(' / ')[0]);
    await context.setOffline(true);
    await placeLocalBall(workshop);
    await localSaved(workshop);
    const count = await workshop.locator('#count').textContent();
    assert.equal(Number(count?.split(' / ')[0]), before + 1);
    assert.equal(await workshop.locator('#share').isEnabled(), false);
    await context.setOffline(false);
    await workshop.reload();
    await localReady(workshop);
    assert.equal(workshop.url(), draft);
    assert.equal(await workshop.locator('#count').textContent(), count);
    await workshop.goto(new URL(draft).origin + new URL(draft).pathname);
    await localReady(workshop);
    assert.equal(workshop.url(), draft, 'A bare launch resumes the last successfully opened local project');
    assert.equal(sockets, 0, 'Local creation, editing and reload never open a WebSocket');
    const panel = await openLocalProjects(workshop);
    let row = panel.locator('li').filter({ hasText: 'Local acceptance' });
    workshop.once('dialog', (dialog) => void dialog.accept('Renamed acceptance'));
    await row.getByRole('button', { name: 'Rename project', exact: true }).click();
    row = panel.locator('li').filter({ hasText: 'Renamed acceptance' });
    await row.getByText('Renamed acceptance · Revision 2', { exact: true }).waitFor();
    await row.getByRole('button', { name: 'Duplicate project', exact: true }).click();
    await panel.locator('li').nth(1).waitFor();
    row = panel
      .locator('li')
      .filter({ has: workshop.getByRole('button', { name: 'Current local project', exact: true }) });
    await row.getByRole('button', { name: 'Show saved revisions', exact: true }).click();
    await row.getByRole('combobox').selectOption('0');
    workshop.once('dialog', (dialog) => void dialog.accept());
    await row.getByRole('button', { name: 'Restore saved revision', exact: true }).click();
    await workshop.waitForFunction(
      (expected) => Number(document.getElementById('count')?.textContent?.split(' / ')[0]) === expected,
      before,
    );
    const download = workshop.waitForEvent('download');
    await row.getByRole('button', { name: 'Export project', exact: true }).click();
    const exported = parseBackup(await readFile(await (await download).path(), 'utf8'));
    assert.equal(exported.design.parts.length, before);
    assert.equal(exported.projectId, new URL(draft).searchParams.get('draft'));
    workshop.once('dialog', (dialog) => void dialog.accept());
    await row.getByRole('button', { name: 'Publish private copy', exact: true }).click();
    await workshop.waitForURL((value) => value.searchParams.get('room')?.startsWith('p-') === true);
    await connected();
    assert.equal(new URL(workshop.url()).searchParams.has('draft'), false);
    assert.equal(Number((await workshop.locator('#count').textContent())?.split(' / ')[0]), before);
    await workshop.goto(original);
    await connected();
    assert.equal(await workshop.locator('#count').textContent(), originalCount);
    await localDraftFaultSmoke(workshop);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
  await localGroupSmoke(page);
}
