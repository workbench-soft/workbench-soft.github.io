import assert from 'node:assert/strict';
import { chromium, type Browser } from 'playwright';
import { createProfile, type Profile } from './kinetic-profile-acceptance-http.ts';
import { publishInBrowser } from './kinetic-custom-acceptance-browser-owner.ts';
import { submitInBrowser, moderateInBrowser, withdrawInBrowser } from './kinetic-community-acceptance-browser-owner.ts';
import {
  openCustomCampaign,
  openCatalog,
  refreshCatalog,
  solveInCommunity,
  reportInBrowser,
} from './kinetic-community-acceptance-browser-guest.ts';
import { catalog as assertCatalog } from './kinetic-community-acceptance-http.ts';

async function context(browser: Browser, source: string, profile?: Profile) {
  const result = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    extraHTTPHeaders: { 'CF-Connecting-IP': source },
  });
  if (profile) {
    const name = 'kinetic_profile_v1';
    assert.ok(profile.credential.startsWith(name + '='));
    await result.addCookies([
      {
        name,
        value: profile.credential.slice(name.length + 1),
        domain: '127.0.0.1',
        path: '/games/',
        httpOnly: true,
        secure: true,
        sameSite: 'Strict',
      },
    ]);
  }
  return result;
}

export async function verifyCommunityBrowser(moderator: Profile) {
  const reporter = await createProfile();
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const author = await context(browser, '192.0.2.10');
    const reviewer = await context(browser, '192.0.2.11', moderator);
    const guest = await context(browser, '192.0.2.12');
    const reporterContext = await context(browser, '192.0.2.13', reporter);
    const pages = await Promise.all([author, reviewer, guest, reporterContext].map((entry) => entry.newPage()));
    const [ownerPage, reviewPage, guestPage, reportPage] = pages;
    const errors: string[] = [];
    for (const page of pages) page.on('pageerror', (error) => errors.push(error.message));
    const { selected } = await publishInBrowser(ownerPage);
    const publication = await submitInBrowser(ownerPage, selected);
    await assertCatalog([]);
    const reviewPanel = await openCustomCampaign(reviewPage, true);
    await moderateInBrowser(reviewPage, reviewPanel);
    const guestPanel = await openCustomCampaign(guestPage);
    const guestCatalog = await openCatalog(guestPanel);
    await solveInCommunity(guestPage, guestCatalog);
    assert.ok((await guest.cookies()).every((cookie) => cookie.name !== 'kinetic_profile_v1'));
    const reportPanel = await openCustomCampaign(reportPage, true);
    const reportCatalog = await openCatalog(reportPanel);
    await reportInBrowser(reportPage, reportCatalog);
    await assertCatalog([]);
    await refreshCatalog(guestPage, guestCatalog);
    await guestCatalog.getByText('No approved community missions yet.', { exact: true }).waitFor();
    await moderateInBrowser(reviewPage, reviewPanel, true);
    await ownerPage.bringToFront();
    await withdrawInBrowser(ownerPage, publication);
    await assertCatalog([]);
    assert.deepEqual(errors, []);
    const evidence = {
      contexts: 4,
      consent: true,
      approved: true,
      solved: true,
      nearbySolutionReplayed: true,
      reported: true,
      withdrawn: true,
    };
    console.info('KINETIC_COMMUNITY_BROWSER_ACCEPTANCE', JSON.stringify(evidence));
  } finally {
    await browser.close();
  }
}
