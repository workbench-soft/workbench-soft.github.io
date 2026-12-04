import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import {
  startService,
  successful,
  inviteMember,
  socket,
  Y,
  assert,
  randomUUID,
  secret,
  change,
  b64,
  cloneDoc,
  digest,
} from './helpers.mjs';
import {
  roots,
  layer,
  document,
  upload,
  initializeV2,
  reserveV2,
  stateV2,
  patch,
  result,
  commitV2,
  renderV2,
  assetId,
} from './v2-helpers.mjs';

test(
  'real Workers v2: immutable results, guarded lifecycle and explicit durable generations',
  { timeout: 120_000 },
  async (t) => {
    const service = await startService();
    t.after(() => service.close());
    const f = await initializeV2(service),
      owner = f.data.member.id;
    const editor = await inviteMember(service, f, 'editor'),
      viewer = await inviteMember(service, f, 'viewer');
    let resultId, extraLayer, checkpointBody, checkpointAck, resizeBody, resizeAck;
    await t.test('opts in explicitly and authenticates typed immutable masks and retained objects', async () => {
      const state = await stateV2(service, f);
      assert.equal(state.documentVersion, 2);
      assert.equal(state.epoch, 1);
      state.doc.destroy();
      assert.equal(
        (await service.request('/rooms', { method: 'POST', json: { ...f.reserve, documentVersion: 1 } })).status,
        409,
      );
      const badMask = new Uint8Array([0, 123, 255, 0]);
      const invalidMask = await service.request(f.path + '/assets/' + assetId(badMask, 2, 2, 'mask'), {
        method: 'PUT',
        token: f.ownerToken,
        body: badMask,
        headers: {
          'Content-Type': 'application/vnd.paint.mask8',
          'X-Paint-Width': '2',
          'X-Paint-Height': '2',
          'X-Paint-Content-SHA256': digest(badMask),
        },
      });
      assert.equal(invalidMask.status, 400);
      assert.equal((await invalidMask.json()).error, 'invalid-mask');
      const hash = await upload(service, f, new Uint8Array([255, 0, 0, 255]), 2, 2, 'mask');
      assert.equal((await service.request(f.path + '/assets/' + hash)).status, 403);
      const mask = await service.request(f.path + '/assets/' + hash, { token: viewer.token });
      assert.equal(mask.headers.get('Content-Type'), 'application/vnd.paint.mask8');
      assert.deepEqual(new Uint8Array(await mask.arrayBuffer()), new Uint8Array([255, 0, 0, 255]));
    });
    await t.test('domain-separated assets allow identical bytes at different dimensions and mask kinds', async () => {
      const small = await reserveV2(service),
        rgba = new Uint8Array(24).fill(255),
        id = secret().slice(0, 32);
      const first = await upload(service, small, rgba, 2, 3),
        second = await upload(service, small, rgba, 3, 2);
      assert.notEqual(first, second);
      const pixel = new Uint8Array(4).fill(255),
        imageId = await upload(service, small, pixel, 1, 1),
        maskId = await upload(service, small, pixel, 2, 2, 'mask');
      assert.notEqual(imageId, maskId);
      const initial = document(1, 2, 3, [layer(id, small.data.member.id, first)]);
      await successful(
        await service.request(small.path + '/initialize', {
          method: 'POST',
          token: small.ownerToken,
          json: { v: 1, id: randomUUID(), epoch: 1, update: b64(Y.encodeStateAsUpdate(initial)) },
        }),
      );
      const resized = document(2, 3, 2, [layer(id, small.data.member.id, second)]);
      await successful(
        await service.request(small.path + '/generations', {
          method: 'POST',
          token: small.ownerToken,
          json: {
            v: 1,
            id: randomUUID(),
            expectedEpoch: 1,
            expectedRevision: 1,
            reason: 'resize',
            update: b64(Y.encodeStateAsUpdate(resized)),
          },
        }),
      );
      const current = await stateV2(service, small);
      assert.equal(current.epoch, 2);
      assert.deepEqual(await renderV2(service, small, current.doc, id), rgba);
      const downloaded = await service.request(small.path + '/assets/' + second, { token: small.ownerToken });
      assert.equal(downloaded.headers.get('X-Paint-Content-SHA256'), digest(rgba));
      initial.destroy();
      resized.destroy();
      current.doc.destroy();
    });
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
      resultId = accepted.operation.id;
      const current = await stateV2(service, f),
        pixels = await renderV2(service, f, current.doc, f.layerId, viewer.token);
      assert.deepEqual(Array.from(pixels.subarray(0, 4)), [200, 10, 10, 255]);
      assert.deepEqual(Array.from(pixels.subarray(4, 8)), [20, 70, 230, 255]);
      assert.deepEqual(Array.from(pixels.subarray(9 * 4, 10 * 4)), [0, 0, 0, 0]);
      assert.deepEqual(
        current.doc
          .getArray(roots.raster)
          .toArray()
          .find((op) => op.id === resultId).object,
        object,
      );
      for (const doc of [before.doc, peer, fresh.doc, current.doc]) doc.destroy();
    });
    await t.test('binds operation authors and immutable IDs, protecting peer history from bypasses', async () => {
      const current = await stateV2(service, f);
      const forged = cloneDoc(current),
        edit = patch(forged, f.layerId, owner, 4);
      assert.equal((await commitV2(service, f, forged, edit.update, {}, editor.token)).response.status, 403);
      const peerDelete = cloneDoc(current),
        index = peerDelete
          .getArray(roots.raster)
          .toArray()
          .findIndex((op) => op.id === resultId);
      const deletion = change(peerDelete, () => peerDelete.getArray(roots.raster).delete(index, 1));
      assert.equal(
        (await commitV2(service, f, peerDelete, deletion, { expectedRevision: current.revision }, editor.token))
          .response.status,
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
    await t.test(
      'concurrent layer additions merge; tombstones retain peer artwork and stable map identity',
      async () => {
        const current = await stateV2(service, f),
          mine = cloneDoc(current),
          theirs = cloneDoc(current);
        extraLayer = secret().slice(0, 32);
        const otherLayer = secret().slice(0, 32);
        const add = (doc, id, author) =>
          change(doc, () => {
            const { id: _id, ...fields } = layer(id, author);
            doc.getMap(roots.layers).set(id, new Y.Map(Object.entries(fields)));
          });
        await successful((await commitV2(service, f, mine, add(mine, extraLayer, owner))).response);
        await successful(
          (await commitV2(service, f, theirs, add(theirs, otherLayer, editor.member.id), {}, editor.token)).response,
        );
        const before = await stateV2(service, f),
          offlineInverse = cloneDoc(before),
          remote = cloneDoc(before);
        const peerStroke = patch(remote, extraLayer, editor.member.id, 5, [7, 9, 13, 255]);
        await successful((await commitV2(service, f, remote, peerStroke.update, {}, editor.token)).response);
        const staleDelete = change(offlineInverse, () =>
          offlineInverse.getMap(roots.layers).get(extraLayer).set('deleted', true),
        );
        assert.equal(
          (await commitV2(service, f, offlineInverse, staleDelete, { expectedRevision: before.revision })).response
            .status,
          409,
        );
        const latest = await stateV2(service, f);
        const physical = cloneDoc(latest),
          erase = change(physical, () => physical.getMap(roots.layers).delete(extraLayer));
        assert.equal(
          (await commitV2(service, f, physical, erase, { expectedRevision: latest.revision })).response.status,
          400,
        );
        const replaced = cloneDoc(latest),
          replace = change(replaced, () => {
            const layers = replaced.getMap(roots.layers);
            layers.set(extraLayer, new Y.Map(Object.entries(layers.get(extraLayer).toJSON())));
          });
        assert.equal(
          (await commitV2(service, f, replaced, replace, { expectedRevision: latest.revision })).response.status,
          409,
        );
        const hide = change(latest.doc, () => latest.doc.getMap(roots.layers).get(extraLayer).set('deleted', true));
        await successful(
          (await commitV2(service, f, latest.doc, hide, { expectedRevision: latest.revision })).response,
        );
        const hidden = await stateV2(service, f),
          restore = change(hidden.doc, () => hidden.doc.getMap(roots.layers).get(extraLayer).set('deleted', false));
        await successful(
          (await commitV2(service, f, hidden.doc, restore, { expectedRevision: hidden.revision })).response,
        );
        const visible = await stateV2(service, f),
          pixels = await renderV2(service, f, visible.doc, extraLayer);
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
      },
    );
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
    await t.test(
      'pixel-verified checkpoint resets an explicit epoch and preserves a private recovery copy',
      async () => {
        const current = await stateV2(service, f),
          layers = [];
        for (const [id, fields] of current.doc.getMap(roots.layers)) {
          const values = fields.toJSON();
          if (values.deleted) continue;
          const operations = current.doc
            .getArray(roots.raster)
            .toArray()
            .filter((op) => op.layerId === id && op.kind === 'result');
          layers.push({
            id,
            ...values,
            object: operations.at(-1)?.object ?? values.object,
            asset: await upload(service, f, await renderV2(service, f, current.doc, id), 8, 8),
          });
        }
        const compacted = document(2, 8, 8, layers);
        checkpointBody = {
          v: 1,
          id: randomUUID(),
          expectedEpoch: 1,
          expectedRevision: current.revision,
          reason: 'checkpoint',
          update: b64(Y.encodeStateAsUpdate(compacted)),
        };
        assert.equal(
          (
            await service.request(f.path + '/generations', {
              method: 'POST',
              token: viewer.token,
              json: checkpointBody,
            })
          ).status,
          403,
        );
        const wrong = document(
          2,
          8,
          8,
          layers.map((item, index) => (index ? item : { ...item, asset: null })),
        );
        assert.equal(
          (
            await service.request(f.path + '/generations', {
              method: 'POST',
              token: f.ownerToken,
              json: { ...checkpointBody, id: randomUUID(), update: b64(Y.encodeStateAsUpdate(wrong)) },
            })
          ).status,
          409,
        );
        const observer = await socket(service, f, viewer.token);
        await observer.wait((message) => message.type === 'state');
        checkpointAck = await successful(
          await service.request(f.path + '/generations', { method: 'POST', token: f.ownerToken, json: checkpointBody }),
        );
        assert.equal(checkpointAck.epoch, 2);
        assert.equal((await observer.wait((message) => message.type === 'generation')).epoch, 2);
        const fresh = await stateV2(service, f);
        assert.equal(fresh.doc.getArray(roots.raster).length, 0);
        assert.equal(
          digest(await renderV2(service, f, fresh.doc, f.layerId)),
          digest(await renderV2(service, f, current.doc, f.layerId)),
        );
        const old = patch(current.doc, f.layerId, owner, 6);
        assert.equal((await commitV2(service, f, current.doc, old.update)).response.status, 409);
        const retained = await successful(await service.request(f.path + '/generations/1', { token: viewer.token }));
        assert.equal(retained.epoch, 1);
        assert.equal(retained.revision, current.revision);
        assert.deepEqual(
          await successful(
            await service.request(f.path + '/generations', {
              method: 'POST',
              token: f.ownerToken,
              json: checkpointBody,
            }),
          ),
          checkpointAck,
        );
        observer.close();
        await observer.waitClosed();
        for (const doc of [current.doc, compacted, wrong, fresh.doc]) doc.destroy();
      },
    );
    await t.test('resize/restore use exact revision and epoch, retaining only the previous generation', async () => {
      const current = await stateV2(service, f),
        pixels = new Uint8Array(10 * 9 * 4).fill(12),
        asset = await upload(service, f, pixels, 10, 9);
      const resized = document(3, 10, 9, [layer(f.layerId, owner, asset)]);
      resizeBody = {
        v: 1,
        id: randomUUID(),
        expectedEpoch: 2,
        expectedRevision: current.revision,
        reason: 'resize',
        update: b64(Y.encodeStateAsUpdate(resized)),
      };
      assert.equal(
        (
          await service.request(f.path + '/generations', {
            method: 'POST',
            token: f.ownerToken,
            json: { ...resizeBody, expectedRevision: current.revision - 1 },
          })
        ).status,
        409,
      );
      resizeAck = await successful(
        await service.request(f.path + '/generations', { method: 'POST', token: f.ownerToken, json: resizeBody }),
      );
      const list = await successful(await service.request(f.path + '/generations', { token: f.ownerToken }));
      assert.equal(list.retained[0].epoch, 2);
      assert.equal(list.retained[0].width, 8);
      assert.equal(list.retained[0].reason, 'resize');
      assert.equal((await service.request(f.path + '/generations/1', { token: f.ownerToken })).status, 404);
      current.doc.destroy();
      resized.destroy();
    });
    await t.test(
      'fresh clients recover generations, assets and retry receipts after all sockets and runtime close',
      async () => {
        await service.stop();
        await service.restart();
        const fresh = await inviteMember(service, f, 'viewer'),
          restored = await stateV2(service, f, fresh.token);
        assert.equal(restored.epoch, 3);
        assert.deepEqual(restored.doc.getMap(roots.metadata).get('header'), { version: 1, width: 10, height: 9 });
        assert.equal(
          digest(await renderV2(service, f, restored.doc, f.layerId, fresh.token)),
          digest(new Uint8Array(10 * 9 * 4).fill(12)),
        );
        assert.deepEqual(
          await successful(
            await service.request(f.path + '/generations', { method: 'POST', token: f.ownerToken, json: resizeBody }),
          ),
          resizeAck,
        );
        assert.equal((await service.request(f.path + '/generations/2', { token: fresh.token })).status, 200);
        assert.equal(
          (
            await service.request(f.path + '/generations/2', {
              method: 'DELETE',
              token: fresh.token,
              json: { expectedRevision: restored.revision },
            })
          ).status,
          403,
        );
        assert.equal(
          (
            await service.request(f.path + '/generations/2', {
              method: 'DELETE',
              token: f.ownerToken,
              json: { expectedRevision: restored.revision },
            })
          ).status,
          204,
        );
        assert.equal((await service.request(f.path + '/generations/2', { token: f.ownerToken })).status, 404);
        // Reusing a retired hash must stage it afresh, not let a queued alarm remove a successful upload.
        await upload(service, f, new Uint8Array(8 * 8 * 4).fill(255), 8, 8);
        await delay(1100); // real maintenance alarm retires old immutable assets after the explicit owner action
        assert.equal(
          (await service.request(f.path + '/assets/' + f.originalAsset, { token: f.ownerToken })).status,
          404,
        );
        assert.equal((await service.request(f.path + '/assets/' + f.asset, { token: f.ownerToken })).status, 200);
        restored.doc.destroy();
      },
    );
    await t.test('large immutable outputs exceed message size without embedding pixels in Yjs', async () => {
      const large = await reserveV2(service),
        id = secret().slice(0, 32),
        bytes = new Uint8Array(3_000_000 * 4).fill(120);
      const asset = await upload(service, large, bytes, 2000, 1500),
        doc = document(1, 2000, 1500, [layer(id, large.data.member.id)]);
      await successful(
        await service.request(large.path + '/initialize', {
          method: 'POST',
          token: large.ownerToken,
          json: { v: 1, id: randomUUID(), epoch: 1, update: b64(Y.encodeStateAsUpdate(doc)) },
        }),
      );
      const edit = result(doc, id, large.data.member.id, 1, asset, { x: 0, y: 0, w: 2000, h: 1500 });
      assert.ok(Buffer.from(edit.update, 'base64').length < 1024);
      await successful((await commitV2(service, large, doc, edit.update, { expectedRevision: 1 })).response);
      const compact = document(2, 2000, 1500, [layer(id, large.data.member.id, asset)]);
      await successful(
        await service.request(large.path + '/generations', {
          method: 'POST',
          token: large.ownerToken,
          json: {
            v: 1,
            id: randomUUID(),
            expectedEpoch: 1,
            expectedRevision: 2,
            reason: 'checkpoint',
            update: b64(Y.encodeStateAsUpdate(compact)),
          },
        }),
      );
      const fresh = await stateV2(service, large);
      assert.equal(fresh.epoch, 2);
      assert.equal(digest(await renderV2(service, large, fresh.doc, id)), digest(bytes));
      doc.destroy();
      compact.destroy();
      fresh.doc.destroy();
    });
    await t.test('the current-document pixel budget includes unique retained originals', async () => {
      const large = await reserveV2(service),
        rgba = new Uint8Array(8_000_000 * 4).fill(255);
      const asset = await upload(service, large, rgba, 4000, 2000),
        author = large.data.member.id;
      const layers = Array.from({ length: 4 }, (_, i) => layer(secret().slice(0, 32), author, asset, { order: i }));
      const source = {
        asset,
        width: 4000,
        height: 2000,
        bounds: { x: 0, y: 0, w: 4000, h: 2000 },
        matrix: [1, 0, 0, 1, 0, 0],
      };
      const excess = document(
        1,
        4000,
        2000,
        layers.map((item, i) => (i ? item : { ...item, object: { originalRaster: source } })),
      );
      assert.equal(
        (
          await service.request(large.path + '/initialize', {
            method: 'POST',
            token: large.ownerToken,
            json: { v: 1, id: randomUUID(), epoch: 1, update: b64(Y.encodeStateAsUpdate(excess)) },
          })
        ).status,
        413,
      );
      assert.equal(
        (await successful(await service.request(large.path + '/session', { token: large.ownerToken }))).initialized,
        false,
      );
      const valid = document(1, 4000, 2000, layers);
      await successful(
        await service.request(large.path + '/initialize', {
          method: 'POST',
          token: large.ownerToken,
          json: { v: 1, id: randomUUID(), epoch: 1, update: b64(Y.encodeStateAsUpdate(valid)) },
        }),
      );
      excess.destroy();
      valid.destroy();
    });
    await t.test(
      'repeated generation checkpoints bound retry history and never replay an expired old epoch',
      async () => {
        let current = await stateV2(service, f),
          last,
          ack;
        for (let i = 0; i < 33; i++) {
          const values = [...current.doc.getMap(roots.layers)].map(([id, fields]) => ({ id, ...fields.toJSON() }));
          const header = current.doc.getMap(roots.metadata).get('header');
          const next = document(current.epoch + 1, header.width, header.height, values);
          last = {
            v: 1,
            id: randomUUID(),
            expectedEpoch: current.epoch,
            expectedRevision: current.revision,
            reason: 'checkpoint',
            update: b64(Y.encodeStateAsUpdate(next)),
          };
          ack = await successful(
            await service.request(f.path + '/generations', { method: 'POST', token: f.ownerToken, json: last }),
          );
          current.doc.destroy();
          current = { ...current, doc: next, epoch: ack.epoch, revision: ack.revision };
          await delay(130);
        }
        assert.equal(
          (
            await service.request(f.path + '/generations', {
              method: 'POST',
              token: f.ownerToken,
              json: checkpointBody,
            })
          ).status,
          409,
        );
        assert.deepEqual(
          await successful(
            await service.request(f.path + '/generations', { method: 'POST', token: f.ownerToken, json: last }),
          ),
          ack,
        );
        const list = await successful(await service.request(f.path + '/generations', { token: f.ownerToken }));
        assert.equal(list.retained.length, 1);
        assert.equal(list.retained[0].epoch, current.epoch - 1);
        await service.restart();
        const fresh = await stateV2(service, f);
        assert.equal(fresh.epoch, current.epoch);
        assert.equal(fresh.doc.getArray(roots.raster).length, 0);
        assert.ok(Buffer.from(fresh.update, 'base64').length < 4096);
        fresh.doc.destroy();
        current.doc.destroy();
      },
    );
    f.doc.destroy();
  },
);
