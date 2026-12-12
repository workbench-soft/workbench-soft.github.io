import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel } from './kinetic-panel-smoke-support.ts';

export const localReady = (page: Page) =>
  page.waitForFunction(() => document.getElementById('status')?.textContent === 'Local project');
export async function openLocalProjects(page: Page) {
  await openPanel(page, 'inspector');
  const panel = page.locator('#local-drafts-panel');
  if ((await panel.locator('details').first().getAttribute('open')) === null)
    await panel.locator('summary').first().click();
  return panel;
}
export async function placeLocalBall(page: Page) {
  await openPanel(page, 'library');
  await page.locator('[data-kind="ball"]').click();
  await openPanel(page, 'inspector');
  await page.locator('#place-center').click();
}
export async function newLocalProject(page: Page, name: string) {
  const panel = await openLocalProjects(page);
  await panel.getByLabel('Project name', { exact: true }).fill(name);
  await panel.getByRole('button', { name: 'New local sandbox', exact: true }).click();
  await page.waitForURL((url) => url.searchParams.has('draft'));
  await localReady(page);
}
export const localSaved = (page: Page) =>
  page.locator('#save-status[data-status="local-saved"]').waitFor({ state: 'attached' });

export async function resumeLocalProjectFromMenu(page: Page, draft: string) {
  const draftUrl = new URL(draft);
  const draftId = draftUrl.searchParams.get('draft');
  assert.ok(draftId);
  await page.goto(new URL(draftUrl.pathname, draftUrl).href);
  await page.locator('.menu-continue').click();
  await localReady(page);
  assert.equal(
    new URL(page.url()).searchParams.get('draft'),
    draftId,
    'Continue resumes the last successfully opened local project',
  );
}
