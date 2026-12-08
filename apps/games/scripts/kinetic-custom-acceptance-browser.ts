import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { verifyInvalidLink } from './kinetic-custom-acceptance-invalid-link.ts';
import { publishInBrowser, revokeInBrowser, shareInBrowser } from './kinetic-custom-acceptance-browser-owner.ts';
import {
  openSharedInBrowser,
  verifyEditor,
  verifyPlayer,
  verifyViewer,
} from './kinetic-custom-acceptance-browser-guest.ts';

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const viewport = { width: 390, height: 844 };
  const author = await browser.newContext({
    viewport,
    isMobile: true,
    hasTouch: true,
    extraHTTPHeaders: { 'CF-Connecting-IP': '192.0.2.10' },
  });
  const recipient = await browser.newContext({
    viewport,
    isMobile: true,
    hasTouch: true,
    extraHTTPHeaders: { 'CF-Connecting-IP': '192.0.2.11' },
  });
  const ownerPage = await author.newPage();
  const guestPage = await recipient.newPage();
  const errors: string[] = [];
  for (const page of [ownerPage, guestPage]) page.on('pageerror', (error) => errors.push(error.message));
  const { selected, revisionId } = await publishInBrowser(ownerPage);
  const viewer = await shareInBrowser(selected, 'viewer');
  await openSharedInBrowser(guestPage, viewer);
  await verifyViewer(guestPage);
  const player = await shareInBrowser(selected, 'player');
  await openSharedInBrowser(guestPage, player);
  await verifyPlayer(guestPage);
  const editor = await shareInBrowser(selected, 'editor');
  await openSharedInBrowser(guestPage, editor);
  await verifyEditor(guestPage, revisionId);
  const replacement = await shareInBrowser(selected, 'player');
  assert.ok(replacement !== player, 'Rotation issues a new capability');
  await openSharedInBrowser(guestPage, player, 404);
  await openSharedInBrowser(guestPage, replacement);
  await revokeInBrowser(selected, 'viewer');
  await openSharedInBrowser(guestPage, viewer, 404);
  await verifyInvalidLink(guestPage);
  assert.ok((await recipient.cookies()).every((cookie) => cookie.name !== 'kinetic_profile_v1'));
  assert.deepEqual(errors, []);
  console.info(
    'KINETIC_CUSTOM_BROWSER_ACCEPTANCE',
    JSON.stringify({ published: true, contexts: 2, shareRoles: 3, localSolve: true, remix: true, revocation: true }),
  );
} finally {
  await browser.close();
}
