import assert from 'node:assert/strict';
import { test } from 'node:test';
import { verifyPaintRelease } from '../scripts/verify-deployment.mjs';

const expected = 'a'.repeat(40);
const stale = 'b'.repeat(40);
const health = (release) => Response.json({ v: 1, service: 'paint', release });

test('waits for the exact release across transport, HTTP and stale-release failures', async () => {
  const responses = [null, new Response(null, { status: 503 }), health(stale), health(expected)];
  const pauses = [];
  await verifyPaintRelease({
    expected,
    request: async (url, init) => {
      assert.equal(url, 'https://paint-sync.workbench-soft.com/health');
      assert.equal(init.cache, 'no-store');
      assert.equal(init.redirect, 'error');
      assert.ok(init.signal instanceof AbortSignal);
      const response = responses.shift();
      if (!response) throw new Error('transport failure');
      return response;
    },
    pause: async (ms) => pauses.push(ms),
  });
  assert.equal(responses.length, 0);
  assert.deepEqual(pauses, [2500, 2500, 2500]);
});

test('never accepts an older release and reports only validated release identifiers', async () => {
  const responses = [health(stale), health('private-response-content'), Response.json(null)];
  await assert.rejects(
    verifyPaintRelease({ expected, request: async () => responses.shift(), pause: async () => {}, attempts: 3 }),
    (error) => {
      assert.match(error.message, /deployment is not verified/);
      assert.ok(error.message.includes(expected));
      assert.ok(error.message.includes(stale));
      assert.match(error.message, /unrecognized/);
      assert.match(error.message, /invalid health schema/);
      assert.doesNotMatch(error.message, /private-response-content/);
      return true;
    },
  );
});

test('rejects invalid JSON and wrong service even if it includes the expected SHA', async () => {
  const responses = [new Response('not JSON'), Response.json({ v: 1, service: 'other', release: expected })];
  await assert.rejects(
    verifyPaintRelease({ expected, request: async () => responses.shift(), pause: async () => {}, attempts: 2 }),
    /invalid health JSON, invalid health schema/,
  );
});

test('does not request the endpoint for a malformed expected SHA', async () => {
  await assert.rejects(
    verifyPaintRelease({ expected: expected + '\n', request: () => assert.fail('Unexpected request') }),
    /Expected Paint release SHA is missing/,
  );
});

test('stops after the retry budget without sleeping after the final attempt', async () => {
  let requests = 0;
  let pauses = 0;
  await assert.rejects(
    verifyPaintRelease({
      expected,
      request: async () => {
        requests++;
        return health(stale);
      },
      pause: async () => {
        pauses++;
      },
    }),
    /deployment is not verified/,
  );
  assert.equal(requests, 24);
  assert.equal(pauses, 23);
});
