import assert from 'node:assert/strict';
import { test } from 'node:test';
import { queryRoomQuotaUsage, roomQuotaEvidence, roomQuotaQuery } from './kinetic-room-observability-quota.ts';

const now = Date.parse('2026-12-09T00:16:00Z');
const account = 'a'.repeat(32);

test('queries exactly two UTC dates with aggregate account metrics', () => {
  const query = roomQuotaQuery(account, now);
  assert.match(query, /date_geq: "2026-12-08", date_leq: "2026-12-09"/);
  assert.match(query, /sum \{ rowsWritten rowsRead duration \}/);
  assert.match(query, /sum \{ requests \}/);
  assert.doesNotMatch(query, /namespaceId|objectId|userAgent|mutation/);
  assert.throws(() => roomQuotaQuery('invalid', now), /Invalid analytics account/);
});

test('projects only daily numbers, distinguishing an observed zero from missing data', () => {
  const value = {
    data: {
      viewer: {
        accounts: [
          {
            periodic: [
              { dimensions: { date: '2026-12-08' }, sum: { rowsWritten: 101_814, rowsRead: 10, duration: 23 } },
              { dimensions: { date: '2026-12-09' }, sum: { rowsWritten: 0, rowsRead: -1 } },
            ],
            invocations: [{ dimensions: { date: '2026-12-09' }, sum: { requests: 24 } }],
            privateField: 'not projected',
          },
        ],
      },
    },
  };
  assert.deepEqual(roomQuotaEvidence(value, now), [
    { date: '2026-12-08', rowsWritten: 101_814, rowsRead: 10, durationGbSeconds: 23, requestsEstimate: null },
    { date: '2026-12-09', rowsWritten: 0, rowsRead: null, durationGbSeconds: null, requestsEstimate: 24 },
  ]);
  assert.equal(roomQuotaEvidence({ ...value, errors: [{ message: 'private detail' }] }, now), null);
  assert.equal(roomQuotaEvidence({}, now), null);
});

test('uses one bounded read-only GraphQL request and does not expose HTTP error bodies', async () => {
  let calls = 0;
  const request: typeof fetch = async (input, init) => {
    calls++;
    assert.equal(input, 'https://api.cloudflare.com/client/v4/graphql');
    assert.equal(init?.method, 'POST');
    assert.equal(init?.redirect, 'error');
    assert.ok(init?.signal);
    assert.deepEqual(JSON.parse(String(init?.body)), { query: roomQuotaQuery(account, now) });
    return new Response('private detail', { status: 403 });
  };
  assert.deepEqual(await queryRoomQuotaUsage(account, 'fixture', now, request), { status: 403, days: null });
  assert.equal(calls, 1);
});
