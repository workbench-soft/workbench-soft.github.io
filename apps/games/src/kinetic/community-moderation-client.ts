import { matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import { decodeReviewQueue, decodeReviewSnapshot, type ReviewItem } from './community-moderation-schema.ts';
import { customError } from '../shared/machine-custom-error.ts';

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
    if (response.status === 409 || response.status === 404) throw customError('reviewChanged');
    if (response.status === 403) throw customError('moderator');
    if (response.status === 429) throw customError('busy');
    if (!response.ok) throw customError('reviewChanged');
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
      if (!response) throw customError('down');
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
      if (!matchesMissionValue(await response?.json(), { decided: true })) throw customError('response');
    },
  };
}
export type CommunityModerationClient = ReturnType<typeof communityModerationClient>;
