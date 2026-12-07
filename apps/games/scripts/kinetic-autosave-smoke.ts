import { openPanel } from './kinetic-panel-smoke-support.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function autosaveSmoke(page: Page) {
  const context = await page.context().browser()!.newContext();
  try {
    const workshop = await context.newPage();
    const url = new URL(page.url());
    url.search = '?new=1';
    url.hash = '';
    await workshop.goto(url.href);
    await workshop.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    const panel = workshop.locator('#autosave-recovery-panel');
    await openPanel(workshop, 'inspector');
    await panel.locator('summary').click();
    await panel.getByText('Local recovery copy saved.').waitFor();
    await openPanel(workshop, 'library');
    await workshop.locator('[data-kind="hamster"]').click();
    await openPanel(workshop, 'inspector');
    await workshop.locator('#place-center').click();
    await workshop.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
    await panel.getByText(/Revision \d+ · \d+ parts/).waitFor();
    const room = workshop.url();
    await workshop.reload();
    await workshop.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    await openPanel(workshop, 'inspector');
    await panel.locator('summary').click();
    await panel.getByText('Local recovery copy saved.').waitFor();
    await panel.getByRole('button', { name: 'Keep as named backup' }).click();
    await panel.getByText('Named backup saved.').waitFor();
    assert.equal(workshop.url(), room);
    const backups = workshop.locator('#blueprint-backups-panel');
    await backups.locator('summary').click();
    await backups.getByRole('button', { name: 'Refresh backups' }).click();
    await backups.getByText(/Workshop autosave/).waitFor();
  } finally {
    await context.close();
  }
}
