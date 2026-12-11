import { isMissionRecord, matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import { decodeCustomRevisionList, isCustomRevisionId } from '../shared/machine-custom-revision-summary.ts';
import { decodePlayerChallenge } from '../shared/machine-custom-player-import.ts';
import { digest } from '../shared/machine-mission-rule-digest.ts';
import { customError } from '../shared/machine-custom-error.ts';

const ROOT = '/games/profile/kinetic/';

export function customRevisionClient(request = fetch) {
  async function post(action: string, body: object, signal: AbortSignal): Promise<unknown> {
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
    if (response.status === 403 || response.status === 409) throw customError('session');
    if (response.status === 404) throw customError('libraryGone');
    if (response.status === 429) throw customError('busy');
    if (!response.ok) throw customError('down');
    return response.json();
  }
  return {
    async list(profileId: string, signal: AbortSignal) {
      const value = await post('custom-list', { expectedProfileId: profileId }, signal);
      if (!isMissionRecord(value)) throw customError('response');
      const revisions = decodeCustomRevisionList(value.revisions);
      if (!matchesMissionValue(value, { revisions })) throw customError('response');
      return revisions;
    },
    async read(profileId: string, revisionId: string, signal: AbortSignal) {
      if (!isCustomRevisionId(revisionId)) throw customError('revisionId');
      const value = await post('custom-read', { expectedProfileId: profileId, revisionId }, signal);
      if (!isMissionRecord(value) || !isMissionRecord(value.revision)) throw customError('response');
      const challenge = decodePlayerChallenge(value.revision.challenge);
      if (
        (await digest(challenge)) !== revisionId ||
        !matchesMissionValue(value, { revision: { schemaVersion: 1, revisionId, challenge } })
      )
        throw customError('response');
      return challenge;
    },
  };
}
export type CustomRevisionClient = ReturnType<typeof customRevisionClient>;
