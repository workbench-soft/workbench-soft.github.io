import { randomBytes } from 'node:crypto';
import { assert, secret } from './fixture-bytes.mjs';
export async function successful(response, status = 200) {
  assert.equal(response.status, status, await response.clone().text());
  return response.json();
}
export async function reserved(service, name = 'Private Paint') {
  const room = randomBytes(16).toString('hex');
  const ownerToken = secret();
  const data = await successful(
    await service.request('/rooms', { method: 'POST', json: { v: 1, room, token: ownerToken, name } }),
    201,
  );
  return { room, ownerToken, data, path: '/rooms/' + room };
}
export async function inviteMember(service, f, role = 'editor', options = {}) {
  const invite = await successful(
    await service.request(f.path + '/invites', { method: 'POST', token: f.ownerToken, json: { role, ...options } }),
    201,
  );
  const token = secret();
  const joined = await successful(
    await service.request(f.path + '/join', { method: 'POST', json: { invite: invite.token, token } }),
    201,
  );
  return { token, member: joined.member, invite };
}
