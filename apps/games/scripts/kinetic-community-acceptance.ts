import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createProfile, status, type Profile } from './kinetic-profile-acceptance-http.ts';
import { owner, publish, readRevision } from './kinetic-custom-acceptance-http.ts';
import { publicationFixture } from '../worker/machine-custom-publication-fixture.ts';
import { isMissionRecord } from '../src/shared/machine-custom-canonical.ts';
import {
  community,
  expectCommunity,
  submitCommunity,
  decide,
  catalog,
  eraseProfile,
  waitForCatalog,
} from './kinetic-community-acceptance-http.ts';
import { verifyModeration } from './kinetic-community-acceptance-moderation.ts';

function readModerator(file: string): Profile {
  const value: unknown = JSON.parse(readFileSync(file, 'utf8'));
  assert.ok(isMissionRecord(value), 'Expected disposable moderator fixture');
  const { id, credential } = value;
  assert.ok(typeof id === 'string' && /^[a-f0-9]{32}$/.test(id), 'Expected disposable moderator ID');
  assert.ok(typeof credential === 'string', 'Expected disposable moderator credential');
  assert.ok(new RegExp('^kinetic_profile_v1=' + id + '\\.[a-f0-9]{64}$').test(credential));
  return { id, credential };
}

async function prepare(file: string) {
  const moderator = await createProfile();
  status(await community('review', {}, moderator), 403, 'No moderator configured by default');
  writeFileSync(file, JSON.stringify(moderator), { mode: 0o600, flag: 'wx' });
  // Only the opaque ID is captured by the local shell, never the session credential.
  process.stdout.write(moderator.id);
}

async function run(moderator: Profile) {
  const author = await createProfile();
  const other = await createProfile();
  const reporter = await createProfile();
  assert.equal(new Set([author.id, other.id, reporter.id, moderator.id]).size, 4);
  const revision = await publish(author, publicationFixture('Community acceptance first'));
  const otherRevision = await publish(other, publicationFixture('Community acceptance second'));
  await catalog([]);
  const optIn = { revisionId: revision.revisionId };
  status(await community('submit', optIn), 403, 'Anonymous submission denied');
  status(await community('submit', optIn, other), 404, 'Cross-owner submission denied');
  status(await community('submit', { ...optIn, expectedProfileId: other.id }, author), 409, 'Stale owner denied');
  const first = await submitCommunity(author, revision);
  const second = await submitCommunity(other, otherRevision);
  assert.equal((await submitCommunity(author, revision)).listingId, first.listingId, 'Idempotent submission');
  await expectCommunity(await community('owner-list', {}, author), {
    listings: [{ summary: first, state: 'pending' }],
  });
  await catalog([]);
  status(await community('read', { listingId: first.listingId }), 404, 'Pending listing is private');
  const a = { summary: first, revision };
  const b = { summary: second, revision: otherRevision };
  await verifyModeration(moderator, author, reporter, a, b);
  assert.deepEqual(await readRevision(author, revision.revisionId), revision);

  await eraseProfile(author);
  status(await community('submit', optIn, author), 403, 'Erased author cannot resubmit');
  status(await owner(author, 'custom-read', optIn), 403, 'Erased private revision denied');
  await waitForCatalog([second]);
  status(await community('read', { listingId: first.listingId }), 404, 'Erased public revision denied');
  await expectCommunity(await community('read', { listingId: second.listingId }), { revision: otherRevision });
  await expectCommunity(await community('withdraw', { listingId: second.listingId }, other), { withdrawn: true });
  await catalog([]);
  status(await decide(moderator, second.listingId, 'pending', 0), 409, 'Withdrawn listing cannot be approved');
  assert.deepEqual(await readRevision(other, otherRevision.revisionId), otherRevision);
  const evidence = {
    profiles: 4,
    moderation: true,
    quarantine: true,
    staleDenied: true,
    ownerErasure: true,
    withdrawal: true,
  };
  console.info('KINETIC_COMMUNITY_ACCEPTANCE', JSON.stringify(evidence));
}

const [mode, file] = process.argv.slice(2);
assert.ok(file && (mode === 'prepare' || mode === 'run' || mode === 'browser'), 'Expected disposable fixture and mode');
if (mode === 'prepare') await prepare(file);
else if (mode === 'run') await run(readModerator(file));
else {
  const { verifyCommunityBrowser } = await import('./kinetic-community-acceptance-browser.ts');
  await verifyCommunityBrowser(readModerator(file));
}
