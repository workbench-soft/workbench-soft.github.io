import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { closePanels, openPanel, panelExpanded } from './kinetic-panel-smoke-support.ts';

export async function panelRevealSmoke(page: Page) {
  console.log('Panels: campaign saved-blueprints and private-room share reveal the inspector');
  await page.setViewportSize({ width: 390, height: 844 });
  await closePanels(page);
  await page.locator('#campaign-open').click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('tab', { name: 'Custom', exact: true }).click();
  await dialog.getByRole('button', { name: 'Open saved blueprints' }).click();
  await dialog.waitFor({ state: 'hidden' });
  await panelExpanded(page, 'inspector', true);
  const backups = page.locator('#blueprint-backups-panel details');
  assert.equal(await backups.getAttribute('open'), '');
  assert.equal(await backups.locator('summary').evaluate((node) => node === document.activeElement), true);
  await closePanels(page);
  await openPanel(page, 'inspector');
  await page.getByRole('button', { name: 'New private workshop' }).click();
  await page.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
  await connected(page);
  await panelExpanded(page, 'inspector', false);
  await page.getByRole('button', { name: 'Manage invitations' }).click();
  await panelExpanded(page, 'inspector', true);
  const invitations = page.locator('#private-invitations');
  assert.equal(await invitations.getAttribute('open'), '');
  assert.equal(await invitations.locator('summary').evaluate((node) => node === document.activeElement), true);
  await closePanels(page);
}
