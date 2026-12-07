import { assert, successful, cloneDoc, change, randomUUID } from '../helpers.mjs';
import { envelope } from '../v2-document.mjs';
import { edit, entry, root, send, stack, state, value } from '../v3-fixture.mjs';

export async function run(t, context) {
  const { service, f, editor, peer, body, ack, proposed, mask } = context;
  const key = 'layer:' + f.layerId;
  await t.test(
    'retains history assets, rejects reused edits and recovers the same durable receipt after restart',
    async () => {
      const current = await state(service, f);
      const replacement = entry(editor.member.id, stack(2, mask));
      const next = edit(current, key, replacement);
      peer.send(next);
      const edited = await peer.wait((message) => message.type === 'ack' && message.id === next.id);
      assert.equal(edited.revision, ack.revision + 1);
      const after = await state(service, f);
      const stale = edit(current, key, entry(f.data.member.id, null));
      assert.equal((await send(service, f, stale)).status, 409);
      assert.equal((await send(service, f, edit(after, key, proposed))).status, 409);
      const deleted = cloneDoc(after);
      const update = change(deleted, () => deleted.getMap(root).delete(key));
      assert.equal(
        (await send(service, f, envelope(deleted, update, { expectedRevision: after.revision }))).status,
        409,
      );
      deleted.destroy();
      const clear = entry(editor.member.id, null);
      const clearBody = edit(after, key, clear);
      const cleared = await successful(await send(service, f, clearBody, editor.token));
      assert.equal(cleared.revision, edited.revision + 1);
      assert.equal(
        (await service.request(f.path + '/assets/' + mask, { method: 'DELETE', token: f.ownerToken })).status,
        409,
      );
      peer.close();
      await service.restart();
      const restored = await state(service, f);
      assert.equal(restored.revision, cleared.revision);
      assert.deepEqual(value(restored, key), clear);
      assert.deepEqual(await successful(await send(service, f, body)), ack);
      assert.deepEqual(await successful(await send(service, f, clearBody, editor.token)), cleared);
      assert.equal(
        (await send(service, f, { ...body, id: randomUUID(), expectedRevision: restored.revision })).status,
        409,
      );
    },
  );
}
