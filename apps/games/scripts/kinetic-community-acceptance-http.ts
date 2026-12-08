import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { json, profilePost, status, type Profile } from './kinetic-profile-acceptance-http.ts';
import { communitySummary, type CommunitySummary } from '../src/shared/machine-community-summary.ts';
import { matchesMissionValue } from '../src/shared/machine-custom-canonical.ts';
import type { ReviewState } from '../src/shared/machine-community-rules.ts';
import type { CustomRevision } from '../worker/machine-custom-publication-verify.ts';

export async function community(action: string, body: object = {}, profile?: Profile) {
  const input = profile ? { expectedProfileId: profile.id, ...body } : body;
  const response = await profilePost('community-' + action, input, profile?.credential);
  assert.equal(response.headers.get('Cache-Control'), 'no-store', action);
  assert.equal(response.headers.get('Referrer-Policy'), 'no-referrer', action);
  assert.equal(response.headers.get('Set-Cookie'), null, action);
  return response;
}

export async function expectCommunity(response: Response, expected: unknown, code = 200) {
  status(response, code, 'Community response status');
  assert.ok(matchesMissionValue(await json(response), expected), 'Expected canonical community response');
}

export async function submitCommunity(profile: Profile, revision: CustomRevision) {
  const response = await community('submit', { revisionId: revision.revisionId }, profile);
  status(response, 201, 'Opt in to review');
  const value = await json(response);
  const listingId = value.listingId;
  assert.ok(typeof listingId === 'string' && /^[a-f0-9]{64}$/.test(listingId), 'Expected opaque listing ID');
  assert.ok(matchesMissionValue(value, { listingId, state: 'pending' }), 'Expected pending submission');
  return communitySummary(listingId, revision.revisionId, revision.challenge);
}

export const decide = (
  moderator: Profile,
  listingId: string,
  expectedState: ReviewState,
  expectedReports: number,
  decision: 'approved' | 'rejected' = 'approved',
) => community('decide', { listingId, expectedState, expectedReports, decision }, moderator);

export async function catalog(listings: CommunitySummary[]) {
  await expectCommunity(await community('list'), { listings });
}

export async function inspectListing(
  moderator: Profile,
  summary: CommunitySummary,
  revision: CustomRevision,
  state: ReviewState,
  reasons: string[],
) {
  const response = await community('review-read', { listingId: summary.listingId }, moderator);
  await expectCommunity(response, { review: { summary, state, reasons }, revision });
}

export async function eraseProfile(profile: Profile) {
  const response = await profilePost('delete', { expectedProfileId: profile.id, confirm: true }, profile.credential);
  status(response, 202, 'Request isolated profile erasure');
  status(await profilePost('read', undefined, profile.credential), 403, 'Erased credentials denied');
}

export async function waitForCatalog(listings: CommunitySummary[]) {
  const deadline = Date.now() + 120000;
  do {
    const response = await community('list');
    status(response, 200, 'Poll alarm-driven catalog cleanup');
    if (matchesMissionValue(await json(response), { listings })) return;
    await delay(2000);
  } while (Date.now() < deadline);
  throw Error('Catalog cleanup did not converge');
}
