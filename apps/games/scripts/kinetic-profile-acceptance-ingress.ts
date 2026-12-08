import assert from 'node:assert/strict';

const origin = 'http://127.0.0.1:8787';
const root = '/games/profile/kinetic/';

function post(ip: string, action = 'read', body?: object) {
  return fetch(origin + root + action, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
    ...(body ? { body: JSON.stringify(body) } : {}),
    redirect: 'error',
    signal: AbortSignal.timeout(5000),
  });
}

// Only exercise the local binding after deletion acceptance. Signed-out reads
// consume ingress allowance without allocating profile objects.
export async function verifyProfileIngressLimit() {
  const source = '192.0.2.2';
  let limited = false;
  for (let i = 0; i < 125; i++) {
    const response = await post(source);
    if (response.status === 429) {
      assert.ok(i > 0, 'Fresh source initially admitted');
      assert.equal(response.headers.get('Retry-After'), '60');
      assert.equal(response.headers.get('Cache-Control'), 'no-store');
      await response.text();
      limited = true;
      break;
    }
    assert.equal(response.status, 200, 'Signed-out availability read');
    assert.deepEqual(await response.json(), { profileId: null });
  }
  assert.ok(limited, 'Local source limiter rejects a bounded burst');
  const code = 'f'.repeat(32) + '.' + 'a'.repeat(64);
  assert.equal((await post(source, 'redeem', { code })).status, 429, 'Same limit applies before guessed ID resolution');
  assert.equal((await post('192.0.2.3')).status, 200, 'Independent source still admitted');
}
