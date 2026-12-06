import { stateV2, roots, commitV2 } from '../v2-helpers.mjs';
import { cloneDoc, change, successful, assert } from '../helpers.mjs';

export async function run(t, context) {
  const { service, f, editor } = context;
  await t.test(
    'field-item guards reject equal-value peer overwrite while allowing unrelated concurrent edits',
    async () => {
      const current = await stateV2(service, f),
        local = cloneDoc(current),
        peer = cloneDoc(current);
      const fields = local.getMap(roots.layers).get(f.layerId),
        item = fields._map.get('opacity').id;
      const guards = [{ layerId: f.layerId, field: 'opacity', item: { client: item.client, clock: item.clock } }];
      const equal = change(peer, () => peer.getMap(roots.layers).get(f.layerId).set('opacity', 1));
      await successful((await commitV2(service, f, peer, equal, {}, editor.token)).response);
      const inverse = change(local, () => fields.set('opacity', 0.5));
      assert.equal((await commitV2(service, f, local, inverse, { guards })).response.status, 409);
      const next = await stateV2(service, f),
        unrelated = cloneDoc(next),
        token = next.doc.getMap(roots.layers).get(f.layerId)._map.get('opacity').id;
      const rename = change(unrelated, () => unrelated.getMap(roots.layers).get(f.layerId).set('name', 'Peer name'));
      await successful((await commitV2(service, f, unrelated, rename, {}, editor.token)).response);
      const undo = change(next.doc, () => next.doc.getMap(roots.layers).get(f.layerId).set('opacity', 0.75));
      await successful(
        (
          await commitV2(service, f, next.doc, undo, {
            guards: [{ layerId: f.layerId, field: 'opacity', item: { client: token.client, clock: token.clock } }],
          })
        ).response,
      );
      const merged = await stateV2(service, f);
      assert.equal(merged.doc.getMap(roots.layers).get(f.layerId).get('name'), 'Peer name');
      for (const doc of [current.doc, local, peer, next.doc, unrelated, merged.doc]) doc.destroy();
    },
  );
}
