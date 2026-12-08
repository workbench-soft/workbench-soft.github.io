import assert from 'node:assert/strict';
import { json, profilePost, status, type Profile } from './kinetic-profile-acceptance-http.ts';
import { decodeCustomRevision, isRevisionId } from '../worker/machine-custom-publication-record.ts';
import type { CustomShareMode } from '../src/shared/machine-custom-share-mode.ts';

export async function owner(profile: Profile, action: string, body: object = {}) {
  const response = await profilePost(action, { expectedProfileId: profile.id, ...body }, profile.credential);
  assert.equal(response.headers.get('Cache-Control'), 'no-store', action);
  return response;
}

export async function publish(profile: Profile, submission: object) {
  const response = await owner(profile, 'custom-submit', { submission });
  status(response, 201, 'Server-replayed private publication');
  const value = await json(response);
  assert.equal(value.kind, 'stored');
  assert.deepEqual(Object.keys(value).toSorted(), ['kind', 'revision']);
  const revision = value.revision;
  assert.ok(revision && typeof revision === 'object' && 'revisionId' in revision);
  assert.ok(isRevisionId(revision.revisionId));
  return decodeCustomRevision(revision, revision.revisionId);
}

export async function readRevision(profile: Profile, revisionId: string) {
  const response = await owner(profile, 'custom-read', { revisionId });
  status(response, 200, 'Read owner revision');
  const value = await json(response);
  assert.deepEqual(Object.keys(value), ['revision']);
  return decodeCustomRevision(value.revision, revisionId);
}

export async function issueShare(profile: Profile, revisionId: string, mode: CustomShareMode) {
  const response = await owner(profile, 'custom-share', { revisionId, mode });
  status(response, 201, 'Issue share capability');
  const value = await json(response);
  assert.equal(value.revisionId, revisionId);
  assert.equal(value.mode, mode);
  assert.ok(typeof value.code === 'string' && /^[a-f0-9]{32}\.[a-f0-9]{64}$/.test(value.code));
  return value.code;
}

export async function readShare(code: string, revisionId: string, mode: CustomShareMode) {
  const response = await profilePost('custom-shared-read', { code });
  status(response, 200, 'Guest share read');
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(response.headers.get('Set-Cookie'), null);
  const value = await json(response);
  assert.equal(value.mode, mode);
  assert.deepEqual(Object.keys(value).toSorted(), ['mode', 'revision']);
  return decodeCustomRevision(value.revision, revisionId);
}
