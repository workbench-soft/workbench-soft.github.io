import assert from 'node:assert/strict';
import { createProfile, json, post, profilePost, status } from './kinetic-profile-acceptance-http.ts';
import { issueShare, owner, publish, readRevision, readShare } from './kinetic-custom-acceptance-http.ts';
import { publicationFixture } from '../worker/machine-custom-publication-fixture.ts';
import { createCustomDraft } from '../src/shared/machine-custom-draft.ts';
import { playerChallengeFromDraft } from '../src/shared/machine-custom-player.ts';
import { createPlayerAttempt } from '../src/shared/machine-custom-attempt-record.ts';
import { part } from '../src/shared/machine-puzzle-builder.ts';
import { remixCustomMission } from '../src/shared/machine-custom-remix.ts';
import { decodeCustomRevisionList } from '../src/shared/machine-custom-revision-summary.ts';

const author = await createProfile();
const recipient = await createProfile();
const submission = publicationFixture();
const revision = await publish(author, submission);
const revisionId = revision.revisionId;
assert.deepEqual(revision.challenge, playerChallengeFromDraft(submission.draft));
status(await owner(author, 'custom-submit', { submission }), 429, 'Durable verification cooldown');
const list = await owner(author, 'custom-list');
status(list, 200, 'Owner library');
const summaries = decodeCustomRevisionList((await json(list)).revisions);
assert.deepEqual(
  summaries.map((item) => item.revisionId),
  [revisionId],
);
status(await owner(recipient, 'custom-read', { revisionId }), 404, 'Other owner cannot read private revision');
const otherList = await owner(recipient, 'custom-list');
status(otherList, 200, 'Recipient library');
assert.deepEqual(decodeCustomRevisionList((await json(otherList)).revisions), []);
const readBody = { expectedProfileId: author.id, revisionId };
status(await profilePost('custom-read', readBody), 403, 'Anonymous private read denied');
status(await profilePost('custom-read', readBody, recipient.credential), 409, 'Forged owner denied');

const viewer = await issueShare(author, revisionId, 'viewer');
const player = await issueShare(author, revisionId, 'player');
const editor = await issueShare(author, revisionId, 'editor');
assert.deepEqual(await readShare(viewer, revisionId, 'viewer'), revision);
assert.deepEqual(await readShare(player, revisionId, 'player'), revision);
const shared = await readShare(editor, revisionId, 'editor');
assert.deepEqual(shared, revision);
const crossOrigin = await post(
  '/games/profile/kinetic/custom-shared-read',
  { code: editor },
  undefined,
  'https://other.test',
);
status(crossOrigin, 403, 'Cross-origin capability read denied');

// The recipient constructs a valid part from the public challenge, not the author's private attempt.
const placed = [part('player-1', 'beam', 480, 300)];
const remix = remixCustomMission(shared.challenge, shared.revisionId, placed);
const draft = createCustomDraft(remix.design, remix.options);
const attempt = createPlayerAttempt(playerChallengeFromDraft(draft), placed);
const fork = await publish(recipient, { schemaVersion: 1, draft, attempt });
assert.equal(fork.challenge.sourceRevisionId, revisionId);
assert.ok(fork.revisionId !== revisionId, 'Remix is a separate immutable revision');
assert.deepEqual(await readRevision(author, revisionId), revision);
assert.deepEqual(await readRevision(recipient, fork.revisionId), fork);

const rotated = await issueShare(author, revisionId, 'player');
status(await profilePost('custom-shared-read', { code: player }), 404, 'Rotated capability denied');
assert.deepEqual(await readShare(rotated, revisionId, 'player'), revision);
const revoked = await owner(author, 'custom-revoke-share', { revisionId, mode: 'viewer' });
status(revoked, 200, 'Revoke viewer capability');
status(await profilePost('custom-shared-read', { code: viewer }), 404, 'Revoked viewer denied');
assert.deepEqual(await readShare(editor, revisionId, 'editor'), revision);
const catalog = await profilePost('community-list', {});
status(catalog, 200, 'Community availability');
assert.deepEqual(await json(catalog), { disabled: true });

status(await owner(author, 'delete', { confirm: true }), 202, 'Erase disposable author');
status(await owner(author, 'custom-read', { revisionId }), 403, 'Erased owner denied');
status(await profilePost('custom-shared-read', { code: editor }), 404, 'Erased editor capability denied');
status(await profilePost('custom-shared-read', { code: rotated }), 404, 'Erased player capability denied');
assert.deepEqual(await readRevision(recipient, fork.revisionId), fork);
console.info(
  'KINETIC_CUSTOM_ACCEPTANCE',
  JSON.stringify({
    owners: 2,
    privateRevision: true,
    shareRoles: 3,
    immutableRemix: true,
    crossOwnerDenied: true,
    rotationAndRevocation: true,
    erasedAuthorDenied: true,
    recipientPreserved: true,
    communityDisabled: true,
  }),
);
