import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { json, link, status, type Profile, type Workshop } from './kinetic-profile-acceptance-http.ts';

export async function waitForLink(workshop: Workshop, profile: Profile, settle: boolean, timeout: number) {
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
