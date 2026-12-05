import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { fixture, login, proof, start } from './fixture.ts';
import { ORIGIN } from '../src/types.ts';
afterEach(() => mock.restoreAll());
test('browser requires explicit consent, the matching cookie, and a same-origin POST', async () => {
  const setup = fixture();
  const created = await start(setup);
  const form = await setup.send(`/authorize/${created.id}`);
  const html = await form.text();
  assert.match(html, /Fresh Mac/);
  assert.match(html, /I ran the installer/);
  assert.match(form.headers.get('Set-Cookie')!, /Secure; HttpOnly; SameSite=Lax/);
  const csrf = html.match(/name="csrf" value="([^"]+)"/)![1];
  const cookie = form.headers.get('Set-Cookie')!.split(';')[0];
  const send = (origin: string, proofCookie: string, approved: string) =>
    setup.send(`/authorize/${created.id}`, {
      method: 'POST',
      headers: { Origin: origin, Cookie: proofCookie, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ csrf, consent: approved }),
    });
  assert.equal((await send('https://attacker.example', cookie, 'connect')).status, 403);
  assert.equal((await send(ORIGIN, '', 'connect')).status, 403);
  assert.equal((await send(ORIGIN, cookie, 'no')).status, 403);
  assert.equal(
    setup.requests.some((url) => url.includes('/login/oauth/access_token')),
    false,
  );
});
test('OAuth callback rejects forged state and missing browser cookie before contacting GitHub', async () => {
  const setup = fixture();
  const created = await start(setup);
  const auth = await login(setup, created.id);
  assert.equal((await setup.send(`/oauth/callback?state=${auth.state}&code=code`)).status, 403);
  const badState = `${created.id}.${'x'.repeat(43)}`;
  assert.equal(
    (await setup.send(`/oauth/callback?state=${badState}&code=code`, { headers: { Cookie: auth.cookie } })).status,
    403,
  );
  assert.equal(
    setup.requests.some((url) => url.includes('/login/oauth/access_token')),
    false,
  );
});
test('an OAuth callback can be exchanged only once, even concurrently', async () => {
  const setup = fixture();
  const created = await start(setup);
  const auth = await login(setup, created.id);
  const path = `/oauth/callback?state=${auth.state}&code=code`;
  const responses = await Promise.all([1, 2].map(() => setup.send(path, { headers: { Cookie: auth.cookie } })));
  assert.deepEqual(responses.map((response) => response.status).sort(), [200, 403]);
  assert.equal(setup.requests.filter((url) => url.includes('/login/oauth/access_token')).length, 1);
  assert.equal(setup.requests.filter((url) => url.endsWith('/registration-token')).length, 1);
});
test('denying authorization yields a clear failure and leaves no usable credential', async () => {
  const setup = fixture();
  const created = await start(setup);
  const auth = await login(setup, created.id);
  const response = await setup.send(`/oauth/callback?state=${auth.state}&error=access_denied`, {
    headers: { Cookie: auth.cookie },
  });
  assert.equal(response.status, 403);
  assert.match(await response.text(), /cancelled/);
  assert.equal((await setup.send(`/v1/enrollments/${created.id}`, { headers: proof(created.secret) })).status, 403);
});
