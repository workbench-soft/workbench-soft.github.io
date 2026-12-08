import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { createProfile, issueTransfer, post, profilePost, status } from './kinetic-profile-acceptance-http.ts';

import { verifyProfileRevocation } from './kinetic-profile-live-revocation.ts';

const origin = 'http://127.0.0.1:8787';
export async function verifyExternalProfileDeletion() {
  const profile = await createProfile();
  const code = await issueTransfer(profile);
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 320, height: 720 },
      isMobile: true,
      hasTouch: true,
      extraHTTPHeaders: { 'CF-Connecting-IP': '192.0.2.5' },
    });
    const page = await context.newPage();
    let workshopRequests = 0;
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/games/ws/')) workshopRequests++;
    });
    page.on('websocket', () => workshopRequests++);
    assert.equal((await page.goto(origin + '/games/kinetic-profile/'))?.status(), 200);
    const input = page.getByRole('textbox', { name: 'Code from another device' });
    await input.waitFor();
    assert.equal(await page.getByRole('button', { name: 'Create guest profile' }).count(), 0);
    await input.fill(code);
    await page.getByRole('button', { name: 'Connect this device' }).click();
    const trigger = page.getByRole('button', { name: 'Delete guest profile' });
    await trigger.and(page.locator(':enabled')).click();
    const checkbox = page.getByRole('checkbox');
    await checkbox.waitFor();
    await accessibilitySmoke([page]);
    await checkbox.check();
    const response = page.waitForResponse((value) => value.url() === origin + '/games/profile/kinetic/delete');
    await page.getByRole('button', { name: 'Request permanent deletion' }).click();
    assert.equal((await response).status(), 202);
    const accepted = 'Profile deletion requested. All devices revoked; data cleanup continues.';
    await page.getByText(accepted, { exact: true }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Delete guest profile' }).count(), 0);
    const profileCookie = (await context.cookies()).some((cookie) => cookie.name === 'kinetic_profile_v1');
    assert.equal(profileCookie, false);
    await accessibilitySmoke([page]);
    assert.equal(workshopRequests, 0, 'External deletion never creates or joins a workshop');
    status(await profilePost('read', undefined, profile.credential), 403, 'Original device revoked');
  } finally {
    await browser.close();
  }
  await verifyProfileRevocation((action, body, cookie) =>
    post('/games/profile/kinetic/' + action, body, cookie, origin, '192.0.2.6'),
  );
}
