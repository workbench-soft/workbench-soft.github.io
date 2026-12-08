import assert from 'node:assert/strict';
import { publicationFixture } from '../worker/machine-custom-publication-fixture.ts';
import type { CustomRevision } from '../worker/machine-custom-publication-verify.ts';
import { playerChallengeFromDraft } from '../src/shared/machine-custom-player.ts';
import { digest } from '../src/shared/machine-mission-rule-digest.ts';
import { matchesMissionValue, isMissionRecord } from '../src/shared/machine-custom-canonical.ts';
import { issueDisposableShare, readDisposableShare } from './kinetic-release-publication-share.ts';
import type { PublicationPost } from './kinetic-release-publication-share.ts';

const cookiePattern = /^kinetic_profile_v1=([a-f0-9]{32})\.[a-f0-9]{64}$/;

async function disposableProfile(post: PublicationPost) {
  const created = await post('create');
  assert.equal(created.status, 201, 'Create one disposable publication profile');
  const cookie = created.headers.get('Set-Cookie')?.split(';')[0] ?? '';
  const id = cookiePattern.exec(cookie)?.[1];
  assert.ok(id, 'Expected disposable profile credential');
  return { id, cookie, created };
}

export async function verifyPublicationLifecycle(post: PublicationPost) {
  const submission = publicationFixture('Disposable release verification');
  const challenge = playerChallengeFromDraft(submission.draft);
  const revisionId = await digest(challenge);
  const revision: CustomRevision = { schemaVersion: 1, revisionId, challenge };
  const { id, cookie, created } = await disposableProfile(post);
  const owner = (action: string, body: object = {}) => post(action, { expectedProfileId: id, ...body }, cookie);
  const codes: string[] = [];
  const issue = async (mode: 'viewer' | 'player' | 'editor') => {
    const code = await issueDisposableShare(owner, id, revisionId, mode);
    codes.push(code);
    await readDisposableShare(post, code, { mode, revision });
    return code;
  };
  try {
    const identity: unknown = await created.json();
    assert.ok(isMissionRecord(identity) && identity.profileId === id, 'Creation matches issued identity');
    const active = await post('read', undefined, cookie);
    assert.equal(active.status, 200, 'Read disposable profile');
    const data: unknown = await active.json();
    assert.ok(isMissionRecord(data) && data.profileId === id && data.deletionEnabled === true);
    const published = await owner('custom-submit', { submission });
    assert.equal(published.status, 201, 'Verify synthetic private mission on the server');
    assert.ok(matchesMissionValue(await published.json(), { kind: 'stored', revision }), 'Canonical publication');
    const privateRead = await owner('custom-read', { revisionId });
    assert.equal(privateRead.status, 200, 'Read private revision');
    assert.ok(matchesMissionValue(await privateRead.json(), { revision }), 'Canonical private revision');
    assert.equal((await post('custom-read', { expectedProfileId: id, revisionId })).status, 403);

    const viewer = await issue('viewer');
    const player = await issue('player');
    const editor = await issue('editor');
    const replacement = await issue('player');
    assert.ok(replacement !== player, 'Rotation changes capability');
    await readDisposableShare(post, player);
    const revoked = await owner('custom-revoke-share', { revisionId, mode: 'viewer' });
    assert.equal(revoked.status, 200, 'Revoke disposable viewer link');
    await readDisposableShare(post, viewer);
    await readDisposableShare(post, editor, { mode: 'editor', revision });
    await readDisposableShare(post, replacement, { mode: 'player', revision });
  } finally {
    // This credential was created in this invocation; never accept external identities.
    const deleted = await owner('delete', { confirm: true });
    assert.equal(deleted.status, 202, 'Disposable publication profile deletion acknowledged');
    assert.ok(deleted.headers.get('Set-Cookie')?.includes('Max-Age=0'), 'Disposable credential cleared');
  }
  assert.equal((await owner('custom-read', { revisionId })).status, 403, 'Erased owner denied');
  for (const code of codes) await readDisposableShare(post, code);
}
