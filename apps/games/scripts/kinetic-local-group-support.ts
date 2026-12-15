import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { constructionBlocker } from '../src/shared/machine-construction-blocker.ts';
import { parseBackup } from '../src/shared/machine-blueprint-backup.ts';
import { localSaved, openLocalProjects } from './kinetic-local-project-support.ts';
import { openPanel, selectPart } from './kinetic-panel-smoke-support.ts';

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

export async function placeLocalGear(page: Page, kind: string, name: string, x: number) {
  await openPanel(page, 'library');
  const part = page.locator('[data-kind="' + kind + '"]');
  if (!(await part.isVisible())) {
    await page.locator('#parts-search').fill(kind);
    await part.waitFor({ state: 'visible' });
  }
  await part.click();
  await openPanel(page, 'inspector');
  await page.locator('#place-center').click();
  await localSaved(page);
  const option = page.locator('#part-picker option').filter({ hasText: name });
  const id = await option.getAttribute('value');
  assert.ok(id);
  await selectPart(page, id);
  const precise = page.locator('#precise-panel details');
  if ((await precise.getAttribute('open')) === null) await precise.locator('summary').click();
  await page.locator('#precise-x').fill(String(x));
  // Put the gear row above the existing starter mechanism.
  await page.locator('#precise-y').fill('100');
  await page.locator('#apply-pose').click();
  await localSaved(page);
  await page.waitForFunction((expected) => Number(document.getElementById('pos-x')?.textContent) === expected, x);
  assert.equal(Number(await page.locator('#pos-y').textContent()), 100);
  return id;
}

export function assertLocalGroupCopy(before: Blueprint, after: Blueprint, ids: string[], selected: string[]) {
  const bases = before.parts.filter((part) => ids.includes(part.id));
  const copies = after.parts.slice(before.parts.length);
  assert.deepEqual(after.parts.slice(0, before.parts.length), before.parts);
  assert.deepEqual(selected.toSorted(), copies.map((part) => part.id).toSorted());
  const mapping = new Map(bases.map((base, i) => [base.id, copies[i].id]));
  const [dx, dy] = [copies[0].x - bases[0].x, copies[0].y - bases[0].y];
  assert.ok(Math.hypot(dx, dy) > 0);
  assert.equal(constructionBlocker(before, copies), undefined);
  assert.equal(new Set(after.parts.map((part) => part.id)).size, after.parts.length);
  assert.deepEqual(
    copies,
    bases.map((base, i) => ({ ...base, id: copies[i].id, x: base.x + dx, y: base.y + dy })),
  );
  const internal = before.links.filter((link) => ids.includes(link.from) && ids.includes(link.to));
  const links = after.links.slice(before.links.length);
  assert.deepEqual(after.links.slice(0, before.links.length), before.links);
  assert.equal(links.length, internal.length, 'Copies retain only their internal links');
  const linkIds = new Set(before.links.map((link) => link.id));
  for (const [i, original] of internal.entries()) {
    assert.ok(!linkIds.has(links[i].id));
    linkIds.add(links[i].id);
    assert.deepEqual(links[i], {
      ...original,
      id: links[i].id,
      from: mapping.get(original.from),
      to: mapping.get(original.to),
    });
  }
}

export async function restoreLocalGroup(page: Page, revision: number, expectedParts: number) {
  const panel = await openLocalProjects(page);
  const row = panel
    .locator('li')
    .filter({ has: page.getByRole('button', { name: 'Current local project', exact: true }) });
  await row.getByRole('button', { name: 'Show saved revisions', exact: true }).click();
  await row.getByLabel('Saved revision', { exact: true }).selectOption(String(revision));
  page.once('dialog', (dialog) => void dialog.accept());
  await row.getByRole('button', { name: 'Restore saved revision', exact: true }).click();
  await page.waitForFunction(
    (count) => Number(document.getElementById('count')?.textContent?.split(' / ')[0]) === count,
    expectedParts,
  );
  await localSaved(page);
}
