import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { decodeVerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';
import { json, link, profilePost, status, type Profile, type Workshop } from './kinetic-profile-acceptance-http.ts';
import { waitForLink } from './kinetic-profile-acceptance-link.ts';

export type RestartMode = 'settled' | 'outage' | 'lost-ack';

export async function readCredit(profile: Profile, credential = profile.credential) {
  const response = await profilePost('read', undefined, credential);
  status(response, 200, 'Read authenticated profile after commit');
  const value = await json(response);
  assert.equal(value.profileId, profile.id);
  return decodeVerifiedCredits(value.credits);
}

async function waitForEarned(profile: Profile, roomCredit: unknown) {
  const expected = decodeVerifiedCredits(roomCredit);
  assert.ok(expected.completed.length, 'Expected a committed room award');
  const deadline = Date.now() + 20000;
  do {
    const actual = await readCredit(profile);
    if (actual.completed.length) {
      assert.deepEqual(actual, expected);
      return actual;
    }
    await delay(500);
  } while (Date.now() < deadline);
  throw Error('Remote credit was never committed before the lost acknowledgement');
}

export async function expectedCredit(
  room: Workshop,
  profile: Profile,
  device: string,
  roomCredit: unknown,
  mode: RestartMode,
) {
  if (mode === 'settled') {
    await waitForLink(room, profile, true, 20000);
    const earned = await readCredit(profile);
    assert.deepEqual(await readCredit(profile, device), earned);
    return earned;
  }
  const before = mode === 'lost-ack' ? await waitForEarned(profile, roomCredit) : await readCredit(profile);
  const response = await link(room, profile);
  status(response, 200, 'Read link while profile delivery unacknowledged');
  const value = await json(response);
  assert.equal(value.pending, true, 'Committed victory must leave durable pending delivery');
  if (mode === 'outage') assert.deepEqual(before.completed, [], 'Profile must not receive credit during outage');
  assert.deepEqual(await readCredit(profile, device), before);
  return decodeVerifiedCredits(roomCredit);
}
