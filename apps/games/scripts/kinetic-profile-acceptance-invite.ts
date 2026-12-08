import assert from 'node:assert/strict';
import { json, post, status, type Workshop } from './kinetic-profile-acceptance-http.ts';

export async function invite(workshop: Workshop, role: 'editor' | 'viewer'): Promise<Workshop> {
  const issued = await post(workshop.path + '/invite', { role }, workshop.credential);
  status(issued, 201, 'Issue disposable room invitation');
  const { token } = await json(issued);
  assert.ok(typeof token === 'string');
  const joined = await post(workshop.path + '/membership', { invite: token });
  status(joined, 201, 'Redeem disposable room invitation');
  const credential = joined.headers.get('Set-Cookie')?.split(';')[0];
  assert.ok(credential?.startsWith('kinetic_member_v1='));
  assert.equal((await json(joined)).role, role);
  return { path: workshop.path, credential: credential! };
}
