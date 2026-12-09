import assert from 'node:assert/strict';

const healthUrl = 'https://paint-sync.workbench-soft.com/health';

export async function verifyPaintServiceRelease(expected, request = fetch) {
  if (!expected) return null;
  assert.match(expected, /^[a-f0-9]{40}$/, 'the expected Paint service SHA must be a full commit SHA');
  const response = await request(healthUrl, {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(5_000),
  });
  assert.ok(response.ok, `published Paint service health returned HTTP ${response.status}`);
  const health = await response.json();
  assert.ok(health?.v === 1 && health.service === 'paint', 'unexpected Paint service health contract');
  assert.equal(health.release, expected, 'published Paint service does not match the expected revision');
  return health.release;
}
