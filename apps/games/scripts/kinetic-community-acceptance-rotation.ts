import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import {
  createProfile,
  issueTransfer,
  profilePost,
  redeemTransfer,
  status,
  type Profile,
} from './kinetic-profile-acceptance-http.ts';
import { publish } from './kinetic-custom-acceptance-http.ts';
import { publicationFixture } from '../worker/machine-custom-publication-fixture.ts';
import { parseProfileCredential } from '../worker/machine-profile-credential.ts';
import { decodeCustomRevision } from '../worker/machine-custom-publication-record.ts';
import { isMissionRecord } from '../src/shared/machine-custom-canonical.ts';
import { decodeCommunitySummary } from '../src/shared/machine-community-summary.ts';
import {
  catalog,
  community,
  decide,
  eraseProfile,
  expectCommunity,
  inspectListing,
  submitCommunity,
} from './kinetic-community-acceptance-http.ts';

function profile(value: unknown): Profile {
  assert.ok(isMissionRecord(value) && typeof value.id === 'string' && typeof value.credential === 'string');
  const { id, credential } = value;
  assert.ok(credential.startsWith('kinetic_profile_v1='));
  assert.ok(parseProfileCredential(credential.slice('kinetic_profile_v1='.length))?.profileId === id);
  return { id, credential };
}

async function prepare(previous: Profile, file: string) {
  const next = await createProfile();
  const author = await createProfile();
  const reporter = await createProfile();
  const revision = await publish(author, publicationFixture('Moderator rotation'));
  const summary = await submitCommunity(author, revision);
  status(await community('review', {}, next), 403, 'Replacement has no authority before rotation');
  await expectCommunity(await decide(previous, summary.listingId, 'pending', 0), { decided: true });
  await expectCommunity(await community('report', { listingId: summary.listingId, reason: 'other' }, reporter), {
    result: 'recorded',
  });
  await inspectListing(previous, summary, revision, 'flagged', ['other']);
  await catalog([]);
  writeFileSync(file, JSON.stringify({ next, summary, revision }), { mode: 0o600, flag: 'wx' });
  process.stdout.write(next.id);
}

async function verify(previous: Profile, file: string, configured: boolean) {
  const value: unknown = JSON.parse(readFileSync(file, 'utf8'));
  assert.ok(isMissionRecord(value), 'Expected isolated rotation fixture');
  const next = profile(value.next);
  const summary = decodeCommunitySummary(value.summary);
  const revision = await decodeCustomRevision(value.revision, summary.revisionId);
  const { listingId } = summary;
  status(await profilePost('read', undefined, previous.credential), 200, 'Previous moderator remains a valid guest');
  status(await community('review', {}, previous), 403, 'Previous moderator queue denied');
  status(await community('review-read', { listingId }, previous), 403, 'Previous moderator inspection denied');
  status(await decide(previous, listingId, 'flagged', 1), 403, 'Previous moderator decision denied');
  await catalog([]);
  if (!configured) {
    status(await community('review', {}, next), 403, 'No moderator authority when binding absent');
    status(await decide(next, listingId, 'flagged', 1), 403, 'No decision when binding absent');
    return;
  }
  status(await community('review', { expectedProfileId: next.id }, previous), 409, 'Identity substitution denied');
  await inspectListing(next, summary, revision, 'flagged', ['other']);
  const second = { id: next.id, credential: await redeemTransfer(await issueTransfer(next)) };
  await inspectListing(second, summary, revision, 'flagged', ['other']);
  const outstanding = await issueTransfer(next);
  status(await profilePost('revoke-others', { expectedProfileId: next.id }, next.credential), 204, 'Revoke devices');
  status(await community('review', {}, second), 403, 'Revoked moderator device denied');
  status(await decide(second, listingId, 'flagged', 1), 403, 'Revoked device cannot decide');
  status(await profilePost('redeem', { code: outstanding }), 403, 'Outstanding transfer revoked');
  await expectCommunity(await decide(next, listingId, 'flagged', 1), { decided: true });
  await catalog([summary]);
  await eraseProfile(next);
  status(await community('review', {}, next), 403, 'Erased configured moderator denied');
  status(await decide(next, listingId, 'flagged', 1), 403, 'Erased moderator cannot decide');
  await expectCommunity(await community('read', { listingId }), { revision });
  const evidence = {
    previousDenied: true,
    unconfiguredDenied: true,
    queuePreserved: true,
    deviceRevoked: true,
    transferRevoked: true,
    erasedModeratorDenied: true,
    authorPreserved: true,
  };
  console.info('KINETIC_COMMUNITY_MODERATOR_ROTATION', JSON.stringify(evidence));
}

const [mode, previousFile, rotationFile] = process.argv.slice(2);
assert.ok(previousFile && rotationFile && (mode === 'prepare' || mode === 'unconfigured' || mode === 'verify'));
const previous = profile(JSON.parse(readFileSync(previousFile, 'utf8')));
if (mode === 'prepare') await prepare(previous, rotationFile);
else await verify(previous, rotationFile, mode === 'verify');
