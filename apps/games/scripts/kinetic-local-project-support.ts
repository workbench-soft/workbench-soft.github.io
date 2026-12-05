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
