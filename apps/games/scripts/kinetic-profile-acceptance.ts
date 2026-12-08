import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { requestDeletionInBrowser } from './kinetic-profile-acceptance-browser.ts';
import { verifyProfileIngressLimit } from './kinetic-profile-acceptance-ingress.ts';
import { verifyNativeProfileUnavailable } from './kinetic-profile-acceptance-native.ts';
import { verifyExternalProfileDeletion } from './kinetic-profile-acceptance-external.ts';
import {
  createProfile,
  createWorkshop,
  credits,
  issueTransfer,
  json,
  link,
  post,
  profilePost,
  redeemTransfer,
  status,
  type Profile,
  type Workshop,
} from './kinetic-profile-acceptance-http.ts';

async function waitForLink(workshop: Workshop, profile: Profile, settle: boolean, timeout: number) {
  const deadline = Date.now() + timeout;
  do {
    const response = await link(workshop, profile);
    if (response.status === 200) {
      const value = await json(response);
      assert.equal(value.status, 'linked', 'Workshop link acknowledged');
      assert.ok(value.profileId === profile.id, 'Linked to the expected profile');
      if (!settle || value.pending === false) return;
    } else {
      status(response, 409, 'Only an outstanding conflicting link can delay relinking');
    }
    // Bound concurrent cleanup polling below the real ingress quota.
    await delay(4000);
  } while (Date.now() < deadline);
  throw Error('Workshop link or cleanup did not settle before deadline');
}

async function expectRevoked(profile: Profile, secondDevice: string, transfer: string) {
  status(await profilePost('read', undefined, profile.credential), 403, 'Original device revoked');
  status(await profilePost('read', undefined, secondDevice), 403, 'Second device revoked');
  status(await profilePost('redeem', { code: transfer }), 403, 'Outstanding transfer revoked');
}

const original = await createProfile();
const replacement = await createProfile();
const read = await profilePost('read', undefined, original.credential);
status(read, 200, 'Read active profile');
assert.equal((await json(read)).deletionEnabled, true, 'Local-only deletion gate enabled');
const secondDevice = await redeemTransfer(await issueTransfer(original));
const transfer = await issueTransfer(original);
const rooms = [await createWorkshop(), await createWorkshop()];
const before = await Promise.all(rooms.map(credits));

for (const room of rooms) {
  await waitForLink(room, original, true, 20000);
  status(await link(room, replacement), 409, 'Settled old link prevents replacement');
}
const confirmation = { expectedProfileId: original.id, confirm: true };
status(await profilePost('delete', confirmation), 403, 'Anonymous deletion denied');
status(
  await post('/games/profile/kinetic/delete', confirmation, original.credential, 'https://other.test'),
  403,
  'Cross-origin deletion denied',
);
status(
  await profilePost('delete', { ...confirmation, confirm: false }, original.credential),
  400,
  'Missing consent denied',
);
status(
  await profilePost('delete', { ...confirmation, expectedProfileId: replacement.id }, original.credential),
  409,
  'Wrong profile denied',
);
await requestDeletionInBrowser(original);
await expectRevoked(original, secondDevice, transfer);

// Both old links had fully delivered credit before deletion. A successful
// replacement proves the nonpending entries were actually removed by alarm.
await Promise.all(rooms.map((room) => waitForLink(room, replacement, false, 120000)));
const after = await Promise.all(rooms.map(credits));
assert.deepEqual(after, before, 'Workshop membership and earned local/shared credits retained');
await expectRevoked(original, secondDevice, transfer);
status(await profilePost('read', undefined, replacement.credential), 200, 'Other profile preserved');
await verifyExternalProfileDeletion();
await verifyNativeProfileUnavailable();
await verifyProfileIngressLimit();
console.info(
  'KINETIC_PROFILE_ACCEPTANCE',
  JSON.stringify({
    workshops: 2,
    devicesRevoked: 2,
    transferRevoked: true,
    settledLinksRemoved: true,
    browserConfirmation: true,
    localCreditsRetained: true,
    ingressThrottled: true,
    externalDeletion: true,
    nativeProfileDisabled: true,
  }),
);
