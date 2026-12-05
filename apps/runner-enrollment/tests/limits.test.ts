import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { fixture, login, start } from './fixture.ts';
afterEach(() => mock.restoreAll());
test('limits enrollment creation per IP without minting credentials', async () => {
  const setup = fixture();
  for (let attempt = 0; attempt < 12; attempt++) assert.equal((await start(setup)).response.status, 201);
  assert.equal((await start(setup)).response.status, 429);
  assert.equal(
    setup.requests.some((url) => url.endsWith('/registration-token')),
    false,
  );
});
test('limits member credential issuance independently of IP addresses', async () => {
  const setup = fixture();
  for (let attempt = 0; attempt < 6; attempt++) {
    const created = await start(setup);
    const auth = await login(setup, created.id);
    const response = await setup.send(`/oauth/callback?state=${auth.state}&code=code`, {
      headers: { Cookie: auth.cookie },
    });
    assert.equal(response.status, attempt < 5 ? 200 : 429);
  }
  assert.equal(setup.requests.filter((url) => url.endsWith('/registration-token')).length, 5);
});
test('rejects oversized bodies, invalid fields and browser cross-origin enrollment', async () => {
  const setup = fixture();
  const send = (body: string, origin?: string) =>
    setup.send('/v1/enrollments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(origin ? { Origin: origin } : {}) },
      body,
    });
  assert.equal((await send('x'.repeat(3000))).status, 413);
  assert.equal((await send('{')).status, 400);
  assert.equal((await send('{}')).status, 400);
  assert.equal((await send('{}', 'https://attacker.example')).status, 403);
  assert.equal(setup.requests.length, 0);
});
test('secrets and credentials never become cross-origin readable responses', async () => {
  const setup = fixture();
  const created = await start(setup);
  assert.equal(created.response.headers.get('Access-Control-Allow-Origin'), null);
  assert.equal(created.response.headers.get('Cache-Control'), 'no-store');
  assert.equal(created.response.headers.get('Cross-Origin-Resource-Policy'), 'same-origin');
  const page = await setup.send(`/authorize/${created.id}`);
  assert.match(page.headers.get('Content-Security-Policy')!, /default-src 'none'/);
  assert.equal(page.headers.get('Referrer-Policy'), 'no-referrer');
  assert.equal(page.headers.get('X-Frame-Options'), 'DENY');
});
