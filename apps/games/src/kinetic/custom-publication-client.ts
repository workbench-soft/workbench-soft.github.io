import { PRIVATE_MISSION_BYTES } from '../shared/machine-custom-draft-import.ts';
import { isMissionRecord, matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import { decodePlayerChallenge } from '../shared/machine-custom-player-import.ts';
import { digest } from '../shared/machine-mission-rule-digest.ts';
import type { CustomSubmission } from './custom-publication-files.ts';

const ROOT = '/games/profile/kinetic/';

export function customPublicationClient(request = fetch) {
  function post(action: string, body: object, signal: AbortSignal) {
    const raw = JSON.stringify(body);
    if (new TextEncoder().encode(raw).length > PRIVATE_MISSION_BYTES) throw Error('Submission is too large.');
    return request(ROOT + action, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: raw,
      signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)]),
    });
  }
  return {
    async available(profileId: string, signal: AbortSignal) {
      const response = await post('custom-availability', { expectedProfileId: profileId }, signal);
      if (response.status === 404) return false;
      if (!response.ok) throw Error('Private verification unavailable. Refresh your profile and try again.');
      const value: unknown = await response.json();
      if (!matchesMissionValue(value, { enabled: true, profileId })) throw Error('Invalid verification availability.');
      return true;
    },
    async submit(profileId: string, submission: CustomSubmission, signal: AbortSignal) {
      const response = await post('custom-submit', { expectedProfileId: profileId, submission }, signal);
      if (response.status === 404) throw Error('Private mission verification is disabled.');
      if (response.status === 403 || response.status === 409)
        throw Error('Profile session changed. Refresh and retry.');
      if (response.status === 429) throw Error('Verification limit reached. Wait at least 30 seconds before retrying.');
      if (response.status === 422) throw Error('The server could not verify a nontrivial solution to this mission.');
      if (!response.ok) throw Error('Verification unavailable. Your files are unchanged; retry later.');
      const value: unknown = await response.json();
      if (
        !isMissionRecord(value) ||
        (value.kind !== 'stored' && value.kind !== 'existing') ||
        !isMissionRecord(value.revision) ||
        value.revision.schemaVersion !== 1 ||
        typeof value.revision.revisionId !== 'string'
      )
        throw Error('Invalid verification response.');
      const challenge = decodePlayerChallenge(value.revision.challenge);
      const revisionId = await digest(challenge);
      if (
        value.revision.revisionId !== revisionId ||
        !matchesMissionValue(challenge, submission.attempt.challenge) ||
        !matchesMissionValue(value, { kind: value.kind, revision: { schemaVersion: 1, revisionId, challenge } })
      )
        throw Error('Verification response does not match the submitted mission.');
      return { kind: value.kind, revisionId, title: challenge.level.title };
    },
  };
}
export type CustomPublicationClient = ReturnType<typeof customPublicationClient>;
