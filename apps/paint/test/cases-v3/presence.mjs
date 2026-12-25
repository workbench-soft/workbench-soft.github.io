import { assert, socket } from '../helpers.mjs';

export async function run(t, { service, f, viewer, peer }) {
  await t.test('v3 passes a retouch preview on and takes the stroke out of a viewer sample', async () => {
    const stroke = { id: 1, tool: 'smudge', width: 3, color: '#aabbcc', opacity: 1, points: [{ x: 4, y: 5 }] };
    const presence = {
      version: 1,
      user: { name: 'Painter', color: '#aabbcc' },
      tool: 'smudge',
      cursor: { x: 4, y: 5 },
      selection: null,
      stroke,
    };
    const before = (await (await service.request(f.path + '/state', { token: f.ownerToken })).json()).revision;
    const watcher = await socket(service, f, viewer.token, 'paint.v3');
    const from = (id) => (message) => message.type === 'presence' && message.member.id === id && message.presence;
    const owner = await socket(service, f, f.ownerToken, 'paint.v3');
    owner.send({ v: 1, type: 'presence', presence });
    assert.deepEqual((await watcher.wait(from(f.data.member.id))).presence, presence);

    watcher.send({ v: 1, type: 'presence', presence });
    assert.deepEqual((await peer.wait(from(viewer.member.id))).presence, { ...presence, stroke: null });

    owner.send({ v: 1, type: 'presence', presence: { ...presence, stroke: { ...stroke, tool: 'text' } } });
    const refused = await owner.wait((message) => message.type === 'reject');
    assert.equal(refused.reason, 'invalid-presence');
    const after = (await (await service.request(f.path + '/state', { token: f.ownerToken })).json()).revision;
    assert.equal(after, before, 'A preview is not saved');
    await Promise.all([owner.close(), watcher.close()]);
  });
}
