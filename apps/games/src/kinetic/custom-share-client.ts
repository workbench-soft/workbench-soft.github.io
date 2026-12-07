import { isCustomShareMode, type CustomShareMode } from '../shared/machine-custom-share-mode.ts';
import { isMissionRecord, matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import { decodePlayerChallenge } from '../shared/machine-custom-player-import.ts';
import { digest } from '../shared/machine-mission-rule-digest.ts';
import { validCustomRevisionId, validCustomShareCode } from './custom-share-address.ts';

const ROOT = '/games/profile/kinetic/';

function ownerBody(profileId: string, revisionId: string, mode?: CustomShareMode) {
  if (!validCustomRevisionId(revisionId)) throw Error('Enter a verified mission revision ID.');
  if (mode !== undefined && !isCustomShareMode(mode)) throw Error('Invalid share mode.');
  return { expectedProfileId: profileId, revisionId, ...(mode ? { mode } : {}) };
}

export function customShareClient(request = fetch) {
  async function post(action: string, body: object, signal: AbortSignal, guest = false) {
    const response = await request(ROOT + action, {
      method: 'POST',
      credentials: guest ? 'omit' : 'same-origin',
      cache: 'no-store',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
    });
    if (response.status === 404) throw Error('Mission or sharing is unavailable. The link may have expired.');
    if (response.status === 403 || response.status === 409) throw Error('Access denied. Check your profile or link.');
    if (response.status === 429) throw Error('Mission service busy. Try again shortly.');
    if (!response.ok) throw Error('Mission service unavailable. Try again.');
    return response;
  }
  return {
    async issue(profileId: string, revisionId: string, signal: AbortSignal, mode?: CustomShareMode) {
      const body = ownerBody(profileId, revisionId, mode);
      const expectedMode = mode ?? 'player';
      const value: unknown = await (await post('custom-share', body, signal)).json();
      if (
        !isMissionRecord(value) ||
        value.mode !== expectedMode ||
        value.revisionId !== revisionId ||
        !validCustomShareCode(value.code) ||
        !value.code.startsWith(profileId + '.') ||
        typeof value.expiresAt !== 'number' ||
        !Number.isSafeInteger(value.expiresAt) ||
        value.expiresAt <= Date.now() ||
        !matchesMissionValue(value, { mode: expectedMode, revisionId, code: value.code, expiresAt: value.expiresAt })
      )
        throw Error('Invalid share response.');
      return { code: value.code, expiresAt: value.expiresAt };
    },
    async revoke(profileId: string, revisionId: string, signal: AbortSignal, mode?: CustomShareMode) {
      const value: unknown = await (
        await post('custom-revoke-share', ownerBody(profileId, revisionId, mode), signal)
      ).json();
      if (!matchesMissionValue(value, { revoked: true })) throw Error('Invalid revocation response.');
    },
    async read(code: string, signal: AbortSignal) {
      if (!validCustomShareCode(code)) throw Error('Enter a valid player share code or link.');
      const value: unknown = await (await post('custom-shared-read', { code }, signal, true)).json();
      if (!isMissionRecord(value) || !isCustomShareMode(value.mode) || !isMissionRecord(value.revision))
        throw Error('Invalid shared mission response.');
      const challenge = decodePlayerChallenge(value.revision.challenge);
      const revisionId = await digest(challenge);
      if (!matchesMissionValue(value, { mode: value.mode, revision: { schemaVersion: 1, revisionId, challenge } }))
        throw Error('Invalid shared mission revision.');
      return { challenge, revisionId, mode: value.mode };
    },
  };
}
export type CustomShareClient = ReturnType<typeof customShareClient>;
