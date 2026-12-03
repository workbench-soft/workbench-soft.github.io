import assert from 'node:assert/strict';
import type { Page } from 'playwright';

const connected = (page: Page) =>
  page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');

export async function privateUiSmoke(page: Page) {
  const original = page.url();
  await page.getByRole('button', { name: 'New private workshop' }).click();
  await page.waitForURL((url) => url.searchParams.get('room')?.startsWith('p-') === true);
  await connected(page);
  await page.getByRole('button', { name: 'Manage invitations' }).click();
  await page.getByLabel('Invitation permission').selectOption('viewer');
  await page.getByRole('button', { name: 'Create invitation' }).click();
  const linkInput = page.getByLabel('Invitation link');
  await linkInput.waitFor();
  const link = await linkInput.inputValue();
  assert.ok(new URL(link).hash.startsWith('#invite='));
  const context = await page.context().browser()!.newContext();
  try {
    const guest = await context.newPage();
    await guest.goto(link);
    await connected(guest);
    assert.equal(new URL(guest.url()).hash, '');
    assert.equal(await guest.getByRole('button', { name: 'Manage invitations' }).isDisabled(), true);
    assert.equal(await guest.locator('#place-center').isDisabled(), true);
    await guest.reload();
    await connected(guest);
    await page.getByRole('button', { name: 'Refresh participants' }).click();
    const revoke = page.getByRole('button', { name: /^Revoke access for / });
    await revoke.click();
    await page.getByRole('button', { name: 'Confirm revoke' }).click();
    await page.getByText('Access revoked.', { exact: true }).waitFor();
    await guest.waitForFunction(() => document.getElementById('status')?.textContent === 'Membership unavailable');
  } finally {
    await context.close();
    await page.goto(original);
    await connected(page);
  }
}
