import { stateV2, patch, commitV2, roots } from '../v2-helpers.mjs';
import { cloneDoc, assert, change } from '../helpers.mjs';

export async function run(t, context) {
  const { service, f, owner, editor } = context;
  await t.test('binds operation authors and immutable IDs, protecting peer history from bypasses', async () => {
    const current = await stateV2(service, f);
    const forged = cloneDoc(current),
      edit = patch(forged, f.layerId, owner, 4);
    assert.equal((await commitV2(service, f, forged, edit.update, {}, editor.token)).response.status, 403);
    const peerDelete = cloneDoc(current),
      index = peerDelete
        .getArray(roots.raster)
        .toArray()
        .findIndex((op) => op.id === context.resultId);
    const deletion = change(peerDelete, () => peerDelete.getArray(roots.raster).delete(index, 1));
    assert.equal(
      (await commitV2(service, f, peerDelete, deletion, { expectedRevision: current.revision }, editor.token)).response
        .status,
      403,
    );
    const rewritten = cloneDoc(current),
      array = rewritten.getArray(roots.raster),
      original = array.get(index);
    const replacement = change(rewritten, () => {
      array.delete(index, 1);
      array.insert(index, [{ ...original, object: null }]);
    });
    assert.equal(
      (await commitV2(service, f, rewritten, replacement, { expectedRevision: current.revision })).response.status,
      409,
    );
    assert.equal((await stateV2(service, f)).revision, current.revision);
    for (const doc of [current.doc, forged, peerDelete, rewritten]) doc.destroy();
  });
}
