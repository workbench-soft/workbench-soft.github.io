import assert from 'node:assert/strict';
import { decodeVerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';
import { json, link, profilePost, status, type Profile, type Workshop } from './kinetic-profile-acceptance-http.ts';
import { waitForLink } from './kinetic-profile-acceptance-link.ts';

export async function readCredit(profile: Profile, credential = profile.credential) {
  const response = await profilePost('read', undefined, credential);
  status(response, 200, 'Read authenticated profile after commit');
  const value = await json(response);
  assert.equal(value.profileId, profile.id);
  return decodeVerifiedCredits(value.credits);
}

export async function expectedCredit(
  room: Workshop,
  profile: Profile,
  device: string,
  roomCredit: unknown,
  outage: boolean,
) {
  if (!outage) {
    await waitForLink(room, profile, true, 20000);
    const earned = await readCredit(profile);
    assert.deepEqual(await readCredit(profile, device), earned);
    return earned;
  }
  const response = await link(room, profile);
  status(response, 200, 'Read link while profile delivery unavailable');
  const value = await json(response);
  assert.equal(value.pending, true, 'Committed victory must leave durable pending delivery');
  const before = await readCredit(profile);
  assert.deepEqual(before.completed, [], 'Profile must not receive credit during injected outage');
  assert.deepEqual(await readCredit(profile, device), before);
  return decodeVerifiedCredits(roomCredit);
}
