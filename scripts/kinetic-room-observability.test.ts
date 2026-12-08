import assert from 'node:assert/strict';
import { test } from 'node:test';
import { probeRoomAdmission, roomTelemetryEvidence, roomTelemetryQuery } from './kinetic-room-observability.ts';

const ray = 'a66a560758a08ef9-DFW';

test('probes only a new anonymous membership GET without credentials', async () => {
  const request: typeof fetch = async (input, init) => {
    const path = /^https:\/\/games\.workbench-soft\.com\/games\/ws\/machine\/[a-f0-9]{24}\/membership$/;
    assert.match(String(input), path);
    assert.equal(init?.headers, undefined);
    assert.equal(init?.method, undefined);
    assert.equal(init?.redirect, 'error');
    return new Response(null, { status: 500, headers: { 'cf-ray': ray } });
  };
  assert.deepEqual(await probeRoomAdmission(request), { status: 500, ray });
});

test('queries exactly the synthetic ray and service, without saving a query', () => {
  const query = roomTelemetryQuery(ray, 100, 200);
  assert.equal(query.dry, true);
  assert.deepEqual(query.timeframe, { from: 100, to: 200 });
  assert.equal(query.limit, 20);
  assert.deepEqual(
    query.parameters.filters.map((filter) => filter.value),
    ['workbench-games', '^a66a560758a08ef9(-[A-Z]{3})?
  assert.throws(() => roomTelemetryQuery('.*', 100, 200), /Invalid diagnostic scope/);
  assert.throws(() => roomTelemetryQuery(ray, 200, 100), /Invalid diagnostic scope/);
});

test('ignores other services and rays and never projects raw telemetry', () => {
  const event = (service: string, rayId: string, error: string) => ({
    $metadata: { service, rayId, error },
    source: { headers: { Cookie: 'private-cookie' }, url: 'private-url' },
  });
  const events = [
    event('other', ray, 'Unrelated private error'),
    event('workbench-games', 'a66a560758a08ef8-DFW', 'Unrelated private error'),
    event('workbench-games', ray, 'Storage failure at https://private.example/secret 192.0.2.1'),
  ];
  assert.deepEqual(roomTelemetryEvidence({ result: { events: { events } } }, ray), [
    { error: 'Storage failure at [url] [ip]' },
  ]);
  assert.deepEqual(roomTelemetryEvidence({ result: { events: {} } }, ray), []);
});
],
  );
  assert.throws(() => roomTelemetryQuery('.*', 100, 200), /Invalid diagnostic scope/);
  assert.throws(() => roomTelemetryQuery(ray, 200, 100), /Invalid diagnostic scope/);
});

test('ignores other services and rays and never projects raw telemetry', () => {
  const event = (service: string, rayId: string, error: string) => ({
    $metadata: { service, rayId, error },
    source: { headers: { Cookie: 'private-cookie' }, url: 'private-url' },
  });
  const events = [
    event('other', ray, 'Unrelated private error'),
    event('workbench-games', 'a66a560758a08ef8-DFW', 'Unrelated private error'),
    event('workbench-games', ray, 'Storage failure at https://private.example/secret 192.0.2.1'),
  ];
  assert.deepEqual(roomTelemetryEvidence({ result: { events: { events } } }, ray), [
    { error: 'Storage failure at [url] [ip]' },
  ]);
  assert.deepEqual(roomTelemetryEvidence({ result: { events: {} } }, ray), []);
});
