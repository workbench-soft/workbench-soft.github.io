import { stateV2, patch, commitV2, upload, result, renderV2, roots } from '../v2-helpers.mjs';
import { cloneDoc, successful, assert } from '../helpers.mjs';

export async function run(t, context) {
  const { service, f, editor, owner, viewer } = context;
  await t.test('masked AI/transform output preserves peer pixels and rejects a stale computation', async () => {
    const before = await stateV2(service, f),
      peer = cloneDoc(before);
    const peerEdit = patch(peer, f.layerId, editor.member.id, 1, [20, 70, 230, 255]);
    await successful((await commitV2(service, f, peer, peerEdit.update, {}, editor.token)).response);
    const rgba = new Uint8Array([200, 10, 10, 255, 200, 10, 10, 255, 200, 10, 10, 255, 0, 0, 0, 0]);
    const asset = await upload(service, f, rgba, 2, 2),
      mask = await upload(service, f, new Uint8Array([255, 0, 0, 255]), 2, 2, 'mask');
    const original = await upload(service, f, new Uint8Array(16 * 16 * 4).fill(80), 16, 16);
    f.originalAsset = original;
    const object = {
      text: { value: 'Editable', font: 'sans-serif', color: '#abcdef', x: 2, y: 3, sx: 1, sy: 1, size: 20 },
      objectLayer: true,
      objectOrigin: 'source',
      originalRaster: {
        asset: original,
        width: 16,
        height: 16,
        bounds: { x: 0, y: 0, w: 16, h: 16 },
        matrix: [1, 0, 0, 1, -4, -4],
      },
    };
    const stale = result(
      before.doc,
      f.layerId,
      owner,
      before.revision,
      asset,
      { x: 0, y: 0, w: 2, h: 2 },
      mask,
      object,
    );
    assert.equal(
      (await commitV2(service, f, before.doc, stale.update, { expectedRevision: before.revision })).response.status,
      409,
    );
    const fresh = await stateV2(service, f),
      accepted = result(fresh.doc, f.layerId, owner, fresh.revision, asset, { x: 0, y: 0, w: 2, h: 2 }, mask, object);
    await successful(
      (await commitV2(service, f, fresh.doc, accepted.update, { expectedRevision: fresh.revision })).response,
    );
    context.resultId = accepted.operation.id;
    const current = await stateV2(service, f),
      pixels = await renderV2(service, f, current.doc, f.layerId, viewer.token);
    assert.deepEqual(Array.from(pixels.subarray(0, 4)), [200, 10, 10, 255]);
    assert.deepEqual(Array.from(pixels.subarray(4, 8)), [20, 70, 230, 255]);
    assert.deepEqual(Array.from(pixels.subarray(9 * 4, 10 * 4)), [0, 0, 0, 0]);
    assert.deepEqual(
      current.doc
        .getArray(roots.raster)
        .toArray()
        .find((op) => op.id === context.resultId).object,
      object,
    );
    for (const doc of [before.doc, peer, fresh.doc, current.doc]) doc.destroy();
  });
}
