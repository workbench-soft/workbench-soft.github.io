import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Page } from 'playwright';
import { parseBackup } from '../src/shared/machine-blueprint-backup.ts';
import { localSaved, openLocalProjects } from './kinetic-local-project-support.ts';

export async function localGroupSnapshot(page: Page) {
  await localSaved(page);
  const panel = await openLocalProjects(page);
  await panel.getByRole('button', { name: 'Refresh local projects', exact: true }).click();
  const row = panel
    .locator('li')
    .filter({ has: page.getByRole('button', { name: 'Current local project', exact: true }) });
  const download = page.waitForEvent('download');
  await row.getByRole('button', { name: 'Export project', exact: true }).click();
  const file = await (await download).path();
  assert.ok(file);
  const backup = parseBackup(await readFile(file, 'utf8'));
  const revision = /· Revision (\d+)$/.exec((await row.locator('span').first().textContent()) ?? '');
  assert.ok(revision, 'The public project list exposes its saved revision');
  assert.equal(backup.projectId, new URL(page.url()).searchParams.get('draft'));
  return { design: backup.design, rev: Number(revision[1]) };
}

export async function savedLocalPart(page: Page, id: string) {
  const { design } = await localGroupSnapshot(page);
  const part = design.parts.find((candidate) => candidate.id === id);
  assert.ok(part);
  return part;
}
