import assert from 'node:assert/strict';
import test from 'node:test';
import { verifyPaintServiceRelease } from './paint-release-service.mjs';

const expected = 'a'.repeat(40);
const health = (release = expected) => Response.json({ v: 1, service: 'paint', release });

test('editor-only runs do not contact the published room service', async () => {
  assert.equal(await verifyPaintServiceRelease('', () => assert.fail('unexpected request')), null);
});

test('integrated runs require a full SHA before contacting the service', async () => {
  await assert.rejects(
    verifyPaintServiceRelease('main', () => assert.fail('unexpected request')),
    /full commit SHA/,
  );
});

test('an uncached HTTPS response must identify the exact service release', async () => {
  assert.equal(
    await verifyPaintServiceRelease(expected, (url, options) => {
      assert.equal(url, 'https://paint-sync.workbench-soft.com/health');
      assert.equal(options.cache, 'no-store');
      assert.equal(options.redirect, 'error');
      assert.ok(options.signal instanceof AbortSignal);
      return health();
    }),
    expected,
  );
});

test('a deployment change between checks rejects the integrated run', async () => {
  const responses = [health(), health('b'.repeat(40))];
  const request = () => responses.shift();
  await verifyPaintServiceRelease(expected, request);
  await assert.rejects(verifyPaintServiceRelease(expected, request), /does not match the expected revision/);
});

test('HTTP failure and an unexpected health contract are rejected', async () => {
  await assert.rejects(
    verifyPaintServiceRelease(expected, () => new Response('', { status: 503 })),
    /HTTP 503/,
  );
  await assert.rejects(
    verifyPaintServiceRelease(expected, () => Response.json({ v: 2, service: 'paint', release: expected })),
    /unexpected Paint service health contract/,
  );
});
