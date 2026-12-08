import { isMissionRecord, matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import {
  communitySummary,
  decodeCommunitySummary,
  type CommunitySummary,
} from '../shared/machine-community-summary.ts';
import {
  COMMUNITY_LIMIT,
  isReportReason,
  isReportResult,
  type ReportReason,
} from '../shared/machine-community-rules.ts';
import { decodePlayerChallenge } from '../shared/machine-custom-player-import.ts';
import { digest } from '../shared/machine-mission-rule-digest.ts';

const ROOT = '/games/profile/kinetic/community-';

function decodeCatalog(value: unknown): CommunitySummary[] {
  if (!isMissionRecord(value) || !Array.isArray(value.listings) || value.listings.length > COMMUNITY_LIMIT)
    throw Error('Invalid community catalog.');
  const listings = value.listings.map(decodeCommunitySummary);
  if (
    new Set(listings.map((item) => item.listingId)).size !== listings.length ||
    !matchesMissionValue(value, { listings })
  )
    throw Error('Invalid community catalog.');
  return listings;
}

export function communityClient(request = fetch) {
  async function post(action: string, body: object, signal: AbortSignal, signedIn = false) {
    const response = await request(ROOT + action, {
      method: 'POST',
      credentials: signedIn ? 'same-origin' : 'omit',
      cache: 'no-store',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
    });
    if (action === 'list' && response.status === 404) return;
    if (response.status === 404) throw Error('This mission is no longer available. Refresh the catalog.');
    if (response.status === 403 || response.status === 409) throw Error('Your profile session changed. Sign in again.');
    if (response.status === 429) throw Error('Community service busy. Try again shortly.');
    if (!response.ok) throw Error('Community service unavailable. Try again.');
    return response;
  }
  return {
    async list(signal: AbortSignal) {
      const response = await post('list', {}, signal);
      if (!response) return;
      const value: unknown = await response.json();
      if (matchesMissionValue(value, { disabled: true })) return;
      return decodeCatalog(value);
    },
    async read(summary: CommunitySummary, signal: AbortSignal) {
      const response = await post('read', { listingId: summary.listingId }, signal);
      if (!response) throw Error('Mission unavailable.');
      const value: unknown = await response.json();
      if (!isMissionRecord(value) || !isMissionRecord(value.revision)) throw Error('Invalid community revision.');
      const challenge = decodePlayerChallenge(value.revision.challenge);
      const revisionId = await digest(challenge);
      if (
        revisionId !== summary.revisionId ||
        !matchesMissionValue(value, { revision: { schemaVersion: 1, revisionId, challenge } }) ||
        !matchesMissionValue(communitySummary(summary.listingId, revisionId, challenge), summary)
      )
        throw Error('Community revision does not match the selected listing.');
      return challenge;
    },
    async report(profileId: string, listingId: string, reason: ReportReason, signal: AbortSignal) {
      if (!isReportReason(reason)) throw Error('Select a valid reporting reason.');
      const response = await post('report', { expectedProfileId: profileId, listingId, reason }, signal, true);
      if (!response) throw Error('Reporting unavailable.');
      const value: unknown = await response.json();
      if (
        !isMissionRecord(value) ||
        !isReportResult(value.result) ||
        !matchesMissionValue(value, { result: value.result })
      )
        throw Error('Invalid community report response.');
      return value.result;
    },
  };
}
export type CommunityClient = ReturnType<typeof communityClient>;
