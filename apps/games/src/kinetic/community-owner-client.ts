import { isMissionRecord, matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import { decodeCommunitySummary, type CommunitySummary } from '../shared/machine-community-summary.ts';
import { COMMUNITY_OWNER_LIMIT, isCommunityState, type CommunityState } from '../shared/machine-community-rules.ts';
import { isCustomRevisionId } from '../shared/machine-custom-revision-id.ts';

export type OwnerCommunityListing = { summary: CommunitySummary; state: CommunityState };
export type CommunitySubmission = { listingId: string; state: CommunityState };
const ROOT = '/games/profile/kinetic/community-';

function decodeOwnerListings(value: unknown): OwnerCommunityListing[] {
  if (!isMissionRecord(value) || !Array.isArray(value.listings) || value.listings.length > COMMUNITY_OWNER_LIMIT)
    throw Error('Invalid community publication status.');
  const listings = value.listings.map((item: unknown) => {
    if (!isMissionRecord(item) || !isCommunityState(item.state)) throw Error('Invalid community publication status.');
    return { summary: decodeCommunitySummary(item.summary), state: item.state };
  });
  if (
    new Set(listings.map((item) => item.summary.listingId)).size !== listings.length ||
    new Set(listings.map((item) => item.summary.revisionId)).size !== listings.length ||
    !matchesMissionValue(value, { listings })
  )
    throw Error('Invalid community publication status.');
  return listings;
}

export function communityOwnerClient(request = fetch) {
  async function post(action: string, body: object, signal: AbortSignal) {
    const response = await request(ROOT + action, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
    });
    if (action === 'owner-list' && response.status === 404) return undefined;
    if (response.status === 403 || response.status === 409) throw Error('Profile session changed. Sign in again.');
    if (response.status === 429) throw Error('Community service busy. Try again shortly.');
    if (response.status === 422) throw Error('Submission not accepted. Check public text and community capacity.');
    if (!response.ok) throw Error('Community publication request failed. Refresh and retry.');
    return response;
  }
  return {
    async list(profileId: string, signal: AbortSignal) {
      const response = await post('owner-list', { expectedProfileId: profileId }, signal);
      return response ? decodeOwnerListings(await response.json()) : undefined;
    },
    async submit(profileId: string, revisionId: string, signal: AbortSignal): Promise<CommunitySubmission> {
      if (!isCustomRevisionId(revisionId)) throw Error('Invalid verified revision.');
      const response = await post('submit', { expectedProfileId: profileId, revisionId }, signal);
      const value: unknown = await response?.json();
      if (
        !isMissionRecord(value) ||
        !isCustomRevisionId(value.listingId) ||
        !isCommunityState(value.state) ||
        !matchesMissionValue(value, { listingId: value.listingId, state: value.state })
      )
        throw Error('Invalid community submission receipt.');
      return { listingId: value.listingId, state: value.state };
    },
    async withdraw(profileId: string, listingId: string, signal: AbortSignal) {
      if (!isCustomRevisionId(listingId)) throw Error('Invalid listing ID.');
      const response = await post('withdraw', { expectedProfileId: profileId, listingId }, signal);
      if (!matchesMissionValue(await response?.json(), { withdrawn: true }))
        throw Error('Invalid withdrawal receipt.');
    },
  };
}
export type CommunityOwnerClient = ReturnType<typeof communityOwnerClient>;
