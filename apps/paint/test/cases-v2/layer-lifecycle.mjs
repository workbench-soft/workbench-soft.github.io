import { stateV2, layer, roots, commitV2, patch, renderV2 } from '../v2-helpers.mjs';
import { cloneDoc, secret, change, Y, successful, assert } from '../helpers.mjs';

export async function run(t, context) {
  const { service, f, owner, editor } = context;
  await t.test('concurrent layer additions merge; tombstones retain peer artwork and stable map identity', async () => {
    const current = await stateV2(service, f),
      mine = cloneDoc(current),
      theirs = cloneDoc(current);
    context.extraLayer = secret().slice(0, 32);
    const otherLayer = secret().slice(0, 32);
    const add = (doc, id, author) =>
      change(doc, () => {
        const { id: _id, ...fields } = layer(id, author);
        doc.getMap(roots.layers).set(id, new Y.Map(Object.entries(fields)));
      });
    await successful((await commitV2(service, f, mine, add(mine, context.extraLayer, owner))).response);
    await successful(
      (await commitV2(service, f, theirs, add(theirs, otherLayer, editor.member.id), {}, editor.token)).response,
    );
    const before = await stateV2(service, f),
      offlineInverse = cloneDoc(before),
      remote = cloneDoc(before);
    const peerStroke = patch(remote, context.extraLayer, editor.member.id, 5, [7, 9, 13, 255]);
    await successful((await commitV2(service, f, remote, peerStroke.update, {}, editor.token)).response);
    const staleDelete = change(offlineInverse, () =>
      offlineInverse.getMap(roots.layers).get(context.extraLayer).set('deleted', true),
    );
    assert.equal(
      (await commitV2(service, f, offlineInverse, staleDelete, { expectedRevision: before.revision })).response.status,
      409,
    );
    const latest = await stateV2(service, f);
    const physical = cloneDoc(latest),
      erase = change(physical, () => physical.getMap(roots.layers).delete(context.extraLayer));
    assert.equal(
      (await commitV2(service, f, physical, erase, { expectedRevision: latest.revision })).response.status,
      400,
    );
    const replaced = cloneDoc(latest),
      replace = change(replaced, () => {
        const layers = replaced.getMap(roots.layers);
        layers.set(context.extraLayer, new Y.Map(Object.entries(layers.get(context.extraLayer).toJSON())));
      });
    assert.equal(
      (await commitV2(service, f, replaced, replace, { expectedRevision: latest.revision })).response.status,
      409,
    );
    const hide = change(latest.doc, () => latest.doc.getMap(roots.layers).get(context.extraLayer).set('deleted', true));
    await successful((await commitV2(service, f, latest.doc, hide, { expectedRevision: latest.revision })).response);
    const hidden = await stateV2(service, f),
      restore = change(hidden.doc, () => hidden.doc.getMap(roots.layers).get(context.extraLayer).set('deleted', false));
    await successful((await commitV2(service, f, hidden.doc, restore, { expectedRevision: hidden.revision })).response);
    const visible = await stateV2(service, f),
      pixels = await renderV2(service, f, visible.doc, context.extraLayer);
    assert.equal(visible.doc.getMap(roots.layers).size, 3);
    assert.deepEqual(Array.from(pixels.subarray(20, 24)), [7, 9, 13, 255]);
    for (const doc of [
      current.doc,
      mine,
      theirs,
      before.doc,
      offlineInverse,
      remote,
      latest.doc,
      physical,
      replaced,
      hidden.doc,
      visible.doc,
    ])
      doc.destroy();
  });
}
