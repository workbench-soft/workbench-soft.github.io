import { test } from 'node:test';
import { assert, socket, startService, successful } from './helpers.mjs';
import { initializeV3, negotiated } from './v3-fixture.mjs';

test('V3 staging admits only its configured HTTPS editor origin', { timeout: 120_000 }, async (t) => {
  const editor = 'https://paint-stage.example.test:8443';
  const runtime = await startService({ origin: editor, httpsOrigins: editor, loopbackOrigins: '', enableV3: true });
  t.after(() => runtime.close());
  const service = negotiated(runtime);
  const room = await initializeV3(service);
  t.after(() => room.doc.destroy());
  const path = room.path + '/state';
  const options = { token: room.ownerToken };
  const preflight = await service.request(path, { method: 'OPTIONS' });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), editor);
  assert.equal((await successful(await service.request(path, options))).documentVersion, 3);
  assert.equal((await service.request(path)).status, 403);

  for (const requestOrigin of [
    'https://paint-stage.example.test:9443',
    'https://workbench-soft.com',
    'http://127.0.0.1:47825',
    '',
  ]) {
    const response = await service.request(path, { ...options, requestOrigin });
    assert.equal(response.status, 403);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
    assert.equal((await response.json()).error, 'origin-denied');
  }

  const owner = await socket(service, room, room.ownerToken, 'paint.v3');
  t.after(() => owner.close());
  assert.equal((await owner.wait((message) => message.type === 'state')).documentVersion, 3);
});
