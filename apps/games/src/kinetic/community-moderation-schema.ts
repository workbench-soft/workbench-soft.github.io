import { isMissionRecord, matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import {
  communitySummary,
  decodeCommunitySummary,
  type CommunitySummary,
} from '../shared/machine-community-summary.ts';
import {
  COMMUNITY_LIMIT,
  COMMUNITY_REPORT_LIMIT,
  isReportReason,
  isReviewState,
  type ReportReason,
  type ReviewState,
} from '../shared/machine-community-rules.ts';
import { decodePlayerChallenge } from '../shared/machine-custom-player-import.ts';
import { digest } from '../shared/machine-mission-rule-digest.ts';

export type ReviewItem = { summary: CommunitySummary; state: ReviewState; reasons: ReportReason[] };

function decodeItem(value: unknown): ReviewItem {
  if (
    !isMissionRecord(value) ||
    !isReviewState(value.state) ||
    !Array.isArray(value.reasons) ||
    value.reasons.length > COMMUNITY_REPORT_LIMIT ||
    !value.reasons.every(isReportReason)
  )
    throw Error('Invalid community review item.');
  const item = { summary: decodeCommunitySummary(value.summary), state: value.state, reasons: value.reasons };
  if (!matchesMissionValue(value, item)) throw Error('Invalid community review item.');
  return item;
}

export function decodeReviewQueue(value: unknown): ReviewItem[] {
  if (!isMissionRecord(value) || !Array.isArray(value.listings) || value.listings.length > COMMUNITY_LIMIT)
    throw Error('Invalid community review queue.');
  const listings = value.listings.map(decodeItem);
  if (
    new Set(listings.map((item) => item.summary.listingId)).size !== listings.length ||
    !matchesMissionValue(value, { listings })
  )
    throw Error('Invalid community review queue.');
  return listings;
}

export async function decodeReviewSnapshot(value: unknown, expected: ReviewItem) {
  if (!isMissionRecord(value) || !isMissionRecord(value.revision)) throw Error('Invalid review snapshot.');
  const review = decodeItem(value.review);
  if (!matchesMissionValue(review, expected)) throw Error('Review changed. Refresh the queue before deciding.');
  const challenge = decodePlayerChallenge(value.revision.challenge);
  const revisionId = await digest(challenge);
  if (
    revisionId !== review.summary.revisionId ||
    !matchesMissionValue(communitySummary(review.summary.listingId, revisionId, challenge), review.summary) ||
    !matchesMissionValue(value, { review, revision: { schemaVersion: 1, revisionId, challenge } })
  )
    throw Error('Invalid review snapshot.');
  return { review, challenge };
}
