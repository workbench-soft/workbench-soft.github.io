import { isMissionRecord, matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import {
  communitySummary,
  decodeCommunityCatalog,
  type CommunitySummary,
} from '../shared/machine-community-summary.ts';
import { isReportReason, isReportResult, type ReportReason } from '../shared/machine-community-rules.ts';
import { decodePlayerChallenge } from '../shared/machine-custom-player-import.ts';
import { digest } from '../shared/machine-mission-rule-digest.ts';
import { customError } from '../shared/machine-custom-error.ts';

const ROOT = '/games/profile/kinetic/community-';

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
    if (response.status === 404) throw customError('missionGone');
    if (response.status === 403 || response.status === 409) throw customError('session');
    if (response.status === 429) throw customError('busy');
    if (!response.ok) throw customError('down');
    return response;
  }
  return {
    async list(signal: AbortSignal) {
      const response = await post('list', {}, signal);
      if (!response) return;
      const value: unknown = await response.json();
      if (matchesMissionValue(value, { disabled: true })) return;
      return decodeCommunityCatalog(value);
    },
    async read(summary: CommunitySummary, signal: AbortSignal) {
      const response = await post('read', { listingId: summary.listingId }, signal);
      if (!response) throw customError('down');
      const value: unknown = await response.json();
      if (!isMissionRecord(value) || !isMissionRecord(value.revision)) throw customError('response');
      const challenge = decodePlayerChallenge(value.revision.challenge);
      const revisionId = await digest(challenge);
      if (
        revisionId !== summary.revisionId ||
        !matchesMissionValue(value, { revision: { schemaVersion: 1, revisionId, challenge } }) ||
        !matchesMissionValue(communitySummary(summary.listingId, revisionId, challenge), summary)
      )
        throw customError('response');
      return challenge;
    },
    async report(profileId: string, listingId: string, reason: ReportReason, signal: AbortSignal) {
      if (!isReportReason(reason)) throw customError('reason');
      const response = await post('report', { expectedProfileId: profileId, listingId, reason }, signal, true);
      if (!response) throw customError('down');
      const value: unknown = await response.json();
      if (
        !isMissionRecord(value) ||
        !isReportResult(value.result) ||
        !matchesMissionValue(value, { result: value.result })
      )
        throw customError('response');
      return value.result;
    },
  };
}
export type CommunityClient = ReturnType<typeof communityClient>;
