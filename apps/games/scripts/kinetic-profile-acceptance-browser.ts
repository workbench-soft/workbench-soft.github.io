import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { dismissFirstVisitTutorial } from './kinetic-tutorial-dismiss.ts';
import { waitForProfileConfirmation } from './kinetic-profile-acceptance-confirmation.ts';
import type { Profile } from './kinetic-profile-acceptance-http.ts';

const origin = 'http://127.0.0.1:8787';
const deletionPath = '/games/profile/kinetic/delete';

export async function requestDeletionInBrowser(profile: Profile) {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const viewport = { width: 390, height: 844 };
    const context = await browser.newContext({
      viewport,
      isMobile: true,
      hasTouch: true,
      extraHTTPHeaders: { 'CF-Connecting-IP': '192.0.2.4' },
    });
    const cookieName = 'kinetic_profile_v1';
    assert.ok(profile.credential.startsWith(cookieName + '='));
    await context.addCookies([
      {
        name: cookieName,
        value: profile.credential.slice(cookieName.length + 1),
        domain: '127.0.0.1',
        path: '/games/',
        httpOnly: true,
        secure: true,
        sameSite: 'Strict',
      },
    ]);
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    let requests = 0;
    page.on('request', (request) => {
      if (request.url() === origin + deletionPath) requests++;
    });
    assert.equal((await page.goto(origin + '/games/kinetic/?resume=1&profiles=1'))?.status(), 200);
    await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
    await dismissFirstVisitTutorial(page);
    await page.getByRole('button', { name: 'Campaign map' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Explore all levels and settings', exact: true }).click();
    const summary = dialog.getByText('Guest profile and device transfer', { exact: true });
    await summary.press('Enter');
    const trigger = dialog.getByRole('button', { name: 'Delete guest profile', exact: true });
    const ready = trigger.and(page.locator(':enabled'));
    const expanded = trigger.and(page.locator('[aria-expanded="true"]'));
    await ready.waitFor();
    await ready.press('Enter');
    await expanded.waitFor();
    const group = dialog.locator('.guest-profile-delete');
    const checkbox = group.locator('input[type=checkbox]');
    const submit = group.getByRole('button', { name: 'Request permanent deletion' });
    await waitForProfileConfirmation(page, group, checkbox);
    await page.waitForFunction(() => document.activeElement?.matches('fieldset input[type=checkbox]'));
    assert.equal(await submit.isDisabled(), true);
    await accessibilitySmoke([page]);
    await checkbox.press('Space');
    assert.equal(await submit.isEnabled(), true);
    await group.getByRole('button', { name: 'Cancel deletion' }).press('Enter');
    await group.waitFor({ state: 'hidden' });
    assert.equal(await trigger.evaluate((node) => node === document.activeElement), true);
    assert.equal(requests, 0, 'Cancelling does not send a deletion request');
    await ready.waitFor();
    await ready.press('Enter');
    await expanded.waitFor();
    await waitForProfileConfirmation(page, group, checkbox);
    assert.equal(await checkbox.isChecked(), false, 'Confirmation is reset after cancellation');
    assert.equal(await submit.isDisabled(), true);
    await checkbox.press('Space');
    const response = page.waitForResponse((value) => value.url() === origin + deletionPath);
    await submit.press('Enter');
    const deletion = await response;
    assert.equal(deletion.status(), 202, 'Durable revocation accepted through the browser');
    assert.equal((await deletion.json()).status, 'deletion-requested');
    assert.ok((await deletion.headerValue('set-cookie'))?.includes('Max-Age=0'), 'Initiator cookie cleared');
    const accepted = 'Profile deletion requested. All devices revoked; data cleanup continues.';
    await dialog.getByText(accepted, { exact: true }).waitFor();
    await trigger.waitFor({ state: 'hidden' });
    assert.equal(await summary.evaluate((node) => node === document.activeElement), true);
    assert.equal(
      (await context.cookies()).some((cookie) => cookie.name === cookieName),
      false,
    );
    assert.equal(requests, 1, 'Exactly one confirmed deletion request');
    await accessibilitySmoke([page]);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
