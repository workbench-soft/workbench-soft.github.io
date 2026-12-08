import assert from 'node:assert/strict';

type Post = (action: string, body?: object, cookie?: string) => Promise<Response>;
const cookiePattern = /^kinetic_profile_v1=([a-f0-9]{32})\.[a-f0-9]{64}$/;

function issuedCookie(response: Response) {
  const cookie = response.headers.get('Set-Cookie')?.split(';')[0] ?? '';
  const id = cookiePattern.exec(cookie)?.[1];
  assert.ok(id, 'Expected disposable profile credential');
  return { id, cookie };
}

async function transfer(post: Post, id: string, cookie: string) {
  const response = await post('transfer', { expectedProfileId: id }, cookie);
  assert.equal(response.status, 200, 'Issue disposable transfer');
  const { code } = await response.json();
  assert.ok(typeof code === 'string' && new RegExp('^' + id + '\\.[a-f0-9]{64}$').test(code), 'Expected transfer');
  return code as string;
}

// Only a newly issued synthetic credential can reach the deletion request.
// Never accept a profile ID or credential from the environment or CLI.
export async function verifyProfileRevocation(post: Post) {
  const created = await post('create');
  assert.equal(created.status, 201, 'Create disposable profile');
  const { id, cookie } = issuedCookie(created);
  const confirmation = { expectedProfileId: id, confirm: true };
  let revoked = false;
  try {
    assert.ok((await created.json()).profileId === id, 'Creation identity matches cookie');
    const active = await post('read', undefined, cookie);
    assert.equal(active.status, 200, 'Read disposable profile');
    const data = await active.json();
    assert.ok(data.profileId === id && data.deletionEnabled === true, 'Deletion advertised for disposable profile');
    const redeemed = await post('redeem', { code: await transfer(post, id, cookie) });
    assert.equal(redeemed.status, 201, 'Redeem disposable second device');
    const second = issuedCookie(redeemed);
    assert.ok(second.id === id && second.cookie !== cookie, 'Second device belongs to disposable profile');
    const unused = await transfer(post, id, cookie);
    const deleted = await post('delete', confirmation, cookie);
    revoked = deleted.status === 202;
    assert.ok(revoked, 'Disposable deletion accepted');
    assert.ok((await deleted.json()).status === 'deletion-requested', 'Expected deletion acknowledgement');
    assert.ok(deleted.headers.get('Set-Cookie')?.includes('Max-Age=0'), 'Initiating cookie cleared');
    assert.equal((await post('read', undefined, cookie)).status, 403, 'Original device revoked');
    assert.equal((await post('read', undefined, second.cookie)).status, 403, 'Second device revoked');
    assert.equal((await post('redeem', { code: unused })).status, 403, 'Unused transfer revoked');
  } finally {
    // Best effort on pre-acknowledgement failure, with no retries or extra creation.
    if (!revoked) {
      const cleanup = await post('delete', confirmation, cookie);
      assert.ok(cleanup.status === 202, 'Disposable profile cleanup not acknowledged');
    }
  }
}
