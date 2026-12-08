import assert from 'node:assert/strict';
import { matchesMissionValue, isMissionRecord } from '../src/shared/machine-custom-canonical.ts';
import type { CustomShareMode } from '../src/shared/machine-custom-share-mode.ts';
import type { CustomRevision } from '../worker/machine-custom-publication-verify.ts';
import { validCustomShareCode } from '../src/kinetic/custom-share-address.ts';

export type PublicationPost = (action: string, body?: object, cookie?: string) => Promise<Response>;
export type PublicationOwner = (action: string, body?: object) => Promise<Response>;

export async function issueDisposableShare(
  owner: PublicationOwner,
  id: string,
  revisionId: string,
  mode: CustomShareMode,
) {
  const issued = await owner('custom-share', { revisionId, mode });
  assert.equal(issued.status, 201, 'Issue disposable mission link');
  const value: unknown = await issued.json();
  assert.ok(isMissionRecord(value), 'Expected capability envelope');
  const code = value.code;
  assert.ok(validCustomShareCode(code) && code.startsWith(id + '.'), 'Capability belongs to disposable profile');
  assert.ok(value.mode === mode && value.revisionId === revisionId, 'Capability matches verified revision and role');
  return code;
}

export async function readDisposableShare(
  post: PublicationPost,
  code: string,
  expected?: { revision: CustomRevision; mode: CustomShareMode },
) {
  const response = await post('custom-shared-read', { code });
  assert.equal(response.status, expected ? 200 : 404, 'Disposable share read status');
  assert.equal(response.headers.get('Set-Cookie'), null, 'Guest read does not issue credentials');
  assert.match(response.headers.get('Cache-Control') ?? '', /no-store/i);
  assert.equal(response.headers.get('Referrer-Policy'), 'no-referrer');
  if (expected) {
    assert.ok(matchesMissionValue(await response.json(), expected), 'Canonical solution-free guest response');
  }
}
