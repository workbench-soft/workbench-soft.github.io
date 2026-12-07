import { matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import { decodeReviewQueue, decodeReviewSnapshot, type ReviewItem } from './community-moderation-schema.ts';

const ROOT = '/games/profile/kinetic/community-';
export type ModerationDecision = 'approved' | 'rejected';

export function communityModerationClient(request = fetch) {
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
    if (action === 'review' && (response.status === 403 || response.status === 404)) return;
    if (response.status === 409 || response.status === 404)
      throw Error('Review changed. Refresh the queue before deciding.');
    if (response.status === 403) throw Error('Moderator session unavailable.');
    if (response.status === 429) throw Error('Review service busy. Try again shortly.');
    if (!response.ok) throw Error('Review request failed. Refresh the queue before deciding.');
    return response;
  }
  return {
    async list(profileId: string, signal: AbortSignal) {
      const response = await post('review', { expectedProfileId: profileId }, signal);
      return response ? decodeReviewQueue(await response.json()) : undefined;
    },
    async inspect(profileId: string, item: ReviewItem, signal: AbortSignal) {
      const response = await post(
        'review-read',
        {
          expectedProfileId: profileId,
          listingId: item.summary.listingId,
        },
        signal,
      );
      if (!response) throw Error('Review unavailable.');
      return decodeReviewSnapshot(await response.json(), item);
    },
    async decide(profileId: string, item: ReviewItem, decision: ModerationDecision, signal: AbortSignal) {
      const response = await post(
        'decide',
        {
          expectedProfileId: profileId,
          listingId: item.summary.listingId,
          expectedReports: item.reasons.length,
          expectedState: item.state,
          decision,
        },
        signal,
      );
      if (!matchesMissionValue(await response?.json(), { decided: true }))
        throw Error('Invalid review decision receipt.');
    },
  };
}
export type CommunityModerationClient = ReturnType<typeof communityModerationClient>;
