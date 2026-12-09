import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  createProfile,
  issueTransfer,
  profilePost,
  redeemTransfer,
  status,
  type Profile,
} from './kinetic-profile-acceptance-http.ts';
import { parseProfileCredential } from '../worker/machine-profile-credential.ts';
import { isMissionRecord } from '../src/shared/machine-custom-canonical.ts';
import { community, eraseProfile, expectCommunity } from './kinetic-community-acceptance-http.ts';

const file = process.argv[2];
assert.ok(file);
const value: unknown = JSON.parse(readFileSync(file, 'utf8'));
assert.ok(isMissionRecord(value) && typeof value.id === 'string' && typeof value.credential === 'string');
const moderator: Profile = { id: value.id, credential: value.credential };
assert.ok(moderator.credential.startsWith('kinetic_profile_v1='));
assert.ok(parseProfileCredential(moderator.credential.slice('kinetic_profile_v1='.length))?.profileId === moderator.id);

const ready = (profile?: Profile) => community('moderator-ready', {}, profile);
await expectCommunity(await ready(moderator), { ready: true });
status(await ready(), 404, 'Anonymous readiness denied');
status(await ready(await createProfile()), 404, 'Other profile readiness denied');
await expectCommunity(await community('list'), { disabled: true });
for (const action of ['review', 'review-read', 'decide', 'submit', 'report', 'withdraw'])
  status(await community(action, {}, moderator), 404, 'Community action remains disabled: ' + action);
const second = { id: moderator.id, credential: await redeemTransfer(await issueTransfer(moderator)) };
await expectCommunity(await ready(second), { ready: true });
status(
  await profilePost('revoke-others', { expectedProfileId: moderator.id }, moderator.credential),
  204,
  'Revoke device',
);
status(await ready(second), 404, 'Revoked readiness denied');
await eraseProfile(moderator);
status(await ready(moderator), 404, 'Erased readiness denied');
await expectCommunity(await community('list'), { disabled: true });
const evidence = {
  configured: true,
  anonymousDenied: true,
  otherDenied: true,
  revokedDenied: true,
  erasedDenied: true,
  communityDisabled: true,
};
console.info('KINETIC_COMMUNITY_MODERATOR_READINESS', JSON.stringify(evidence));
