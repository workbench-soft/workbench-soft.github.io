import { successful, cloneDoc, commitBody, change, stroke, assert } from '../helpers.mjs';

export async function run(t, context) {
  const { service } = context;
  await t.test('merges independently edited layer properties and disconnected raster updates', async () => {
    const initial = await successful(await service.request(context.f.path + '/state', { token: context.f.ownerToken }));
    const a = cloneDoc(initial),
      b = cloneDoc(initial);
    const editA = commitBody(
      change(a, () => a.getMap('paint:layers:v1').get(context.f.layerId).set('name', 'Renamed together')),
    );
    const editB = commitBody(change(b, () => b.getMap('paint:layers:v1').get(context.f.layerId).set('opacity', 0.5)));
    await successful(
      await service.request(context.f.path + '/commits', { method: 'POST', token: context.f.ownerToken, json: editA }),
    );
    await successful(
      await service.request(context.f.path + '/commits', { method: 'POST', token: context.editor.token, json: editB }),
    );
    const offlineA = commitBody(stroke(a, context.f.layerId, 3, [0, 255, 0, 255]));
    const offlineB = commitBody(stroke(b, context.f.layerId, 4, [0, 0, 255, 255]));
    await successful(
      await service.request(context.f.path + '/commits', {
        method: 'POST',
        token: context.editor.token,
        json: offlineB,
      }),
    );
    await successful(
      await service.request(context.f.path + '/commits', {
        method: 'POST',
        token: context.f.ownerToken,
        json: offlineA,
      }),
    );
    const restored = cloneDoc(
      await successful(await service.request(context.f.path + '/state', { token: context.f.ownerToken })),
    );
    assert.equal(restored.getMap('paint:layers:v1').get(context.f.layerId).get('name'), 'Renamed together');
    assert.equal(restored.getMap('paint:layers:v1').get(context.f.layerId).get('opacity'), 0.5);
    assert.equal(restored.getArray('paint:raster:v1').length, 3);
    a.destroy();
    b.destroy();
    restored.destroy();
  });
}
