import { isMissionRecord, matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import { decodeCustomRevisionList, isCustomRevisionId } from '../shared/machine-custom-revision-summary.ts';
import { decodePlayerChallenge } from '../shared/machine-custom-player-import.ts';
import { digest } from '../shared/machine-mission-rule-digest.ts';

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
    if (response.status === 403 || response.status === 409) throw Error('Profile session changed. Refresh and retry.');
    if (response.status === 404) throw Error('Private mission or library is unavailable.');
    if (response.status === 429) throw Error('Mission service busy. Try again shortly.');
    if (!response.ok) throw Error('Private mission library unavailable. Try again.');
    return response.json();
  }
  return {
    async list(profileId: string, signal: AbortSignal) {
      const value = await post('custom-list', { expectedProfileId: profileId }, signal);
      if (!isMissionRecord(value)) throw Error('Invalid private mission library.');
      const revisions = decodeCustomRevisionList(value.revisions);
      if (!matchesMissionValue(value, { revisions })) throw Error('Invalid private mission library.');
      return revisions;
    },
    async read(profileId: string, revisionId: string, signal: AbortSignal) {
      if (!isCustomRevisionId(revisionId)) throw Error('Invalid revision ID.');
      const value = await post('custom-read', { expectedProfileId: profileId, revisionId }, signal);
      if (!isMissionRecord(value) || !isMissionRecord(value.revision)) throw Error('Invalid private revision.');
      const challenge = decodePlayerChallenge(value.revision.challenge);
      if (
        (await digest(challenge)) !== revisionId ||
        !matchesMissionValue(value, { revision: { schemaVersion: 1, revisionId, challenge } })
      )
        throw Error('Invalid private revision.');
      return challenge;
    },
  };
}
export type CustomRevisionClient = ReturnType<typeof customRevisionClient>;
