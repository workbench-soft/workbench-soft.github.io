import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { openCampaignExplorer } from './kinetic-campaign-smoke-support.ts';
import { closePanels, openPanel, panelExpanded } from './kinetic-panel-smoke-support.ts';

export async function panelRevealSmoke(page: Page) {
  console.log('Panels: campaign saved-blueprints and private-room share reveal the inspector');
  // The campaign browser is intentionally absent from the focused workshop.
  // Preserve the current private room and peer authorization in the direct editor.
  const direct = new URL(page.url());
  direct.searchParams.delete('layout');
  assert.equal((await page.goto(direct.href))?.status(), 200);
  await connected(page);
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  await page.setViewportSize({ width: 390, height: 844 });
  await openPanel(page, 'inspector', false);
  const project = page.locator('#inspector-project');
  if ((await project.getAttribute('open')) !== null) await project.locator('> summary').click();
  assert.equal(await project.getAttribute('open'), null);
  await closePanels(page);
  await page.locator('#campaign-open').click();
  const dialog = page.getByRole('dialog');
  await openCampaignExplorer(dialog);
  await dialog.getByRole('tab', { name: 'Custom', exact: true }).click();
  await dialog.getByRole('button', { name: 'Open saved blueprints' }).click();
  await dialog.waitFor({ state: 'hidden' });
  await panelExpanded(page, 'inspector', true);
  assert.equal(await project.getAttribute('open'), '');
  const backups = page.locator('#blueprint-backups-panel details');
  assert.equal(await backups.getAttribute('open'), '');
  assert.equal(await backups.locator('summary').evaluate((node) => node === document.activeElement), true);
  await closePanels(page);
  await openPanel(page, 'inspector', false);
  if ((await project.getAttribute('open')) === null) await project.locator('> summary').click();
  const originalRoom = new URL(page.url()).searchParams.get('room');
  await page.getByRole('button', { name: 'New private workshop' }).click();
  await page.waitForURL((url) => {
    const room = url.searchParams.get('room');
    return room !== originalRoom && room?.startsWith('p-') === true;
  });
  await connected(page);
  await panelExpanded(page, 'inspector', false);
  await openPanel(page, 'inspector', false);
  if ((await project.getAttribute('open')) !== null) await project.locator('> summary').click();
  assert.equal(await project.getAttribute('open'), null);
  await closePanels(page);
  await page.getByRole('button', { name: 'Manage invitations' }).click();
  await panelExpanded(page, 'inspector', true);
  assert.equal(await project.getAttribute('open'), '');
  const invitations = page.locator('#private-invitations');
  assert.equal(await invitations.getAttribute('open'), '');
  assert.equal(await invitations.locator('summary').evaluate((node) => node === document.activeElement), true);
  await closePanels(page);
}
