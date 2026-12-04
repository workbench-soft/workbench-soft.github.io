import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import {
  startService,
  initialized,
  reserved,
  successful,
  inviteMember,
  socket,
  secret,
  Y,
  assert,
  randomUUID,
  cloneDoc,
  change,
  stroke,
  commitBody,
  b64,
  digest,
  origin,
} from './helpers.mjs';

test(
  'real Workers runtime: authenticated room, R2 assets, Yjs edits and durable restart',
  { timeout: 120_000 },
  async (t) => {
    const service = await startService();
    t.after(() => service.close());
    let f, editor, viewer, ownerSocket, editorSocket;
    await t.test('atomically reserves and initializes a private room with verified immutable pixels', async () => {
      f = await initialized(service);
      assert.equal(f.ack.durable, true);
      assert.equal(f.ack.revision, 1);
      const retry = await successful(
        await service.request('/rooms', {
          method: 'POST',
          json: { v: 1, room: f.room, token: f.ownerToken, name: 'Private Paint' },
        }),
      );
      assert.equal(retry.member.id, f.data.member.id);
      assert.equal(
        (
          await service.request('/rooms', {
            method: 'POST',
            json: { v: 1, room: f.room, token: secret(), name: 'Hijack' },
          })
        ).status,
        409,
      );
      assert.deepEqual(
        await successful(
          await service.request(f.path + '/initialize', { method: 'POST', token: f.ownerToken, json: f.initialize }),
        ),
        f.ack,
      );
      const response = await service.request(f.path + '/assets/' + f.asset, { token: f.ownerToken });
      assert.equal(response.status, 200);
      assert.deepEqual(new Uint8Array(await response.arrayBuffer()), f.bytes);
      assert.equal(response.headers.get('Cache-Control'), 'no-store');
      assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
    });
    await t.test('denies room-ID-only access, hostile origins, query credentials and corrupted assets', async () => {
      for (const path of ['/state', '/session', '/assets/' + f.asset])
        assert.equal((await service.request(f.path + path)).status, 403);
      for (const requestOrigin of [null, 'null', 'https://evil.test', 'http://localhost:9999'])
        assert.equal((await service.request(f.path + '/state', { token: f.ownerToken, requestOrigin })).status, 403);
      assert.equal((await service.request(f.path + '/state?token=' + secret(), { token: f.ownerToken })).status, 400);
      const bad = new Uint8Array(f.bytes);
      bad[0] = 0;
      assert.equal(
        (
          await service.request(f.path + '/assets/' + f.asset, {
            method: 'PUT',
            token: f.ownerToken,
            body: bad,
            headers: { 'Content-Type': 'application/vnd.paint.rgba', 'X-Paint-Width': '8', 'X-Paint-Height': '8' },
          })
        ).status,
        400,
      );
      assert.equal(
        (await service.request(f.path + '/assets/' + f.asset, { method: 'DELETE', token: f.ownerToken })).status,
        409,
      );
    });
    await t.test('an unfinished unauthenticated join cannot block current members', async () => {
      let source;
      const body = new ReadableStream({
        start(controller) {
          source = controller;
        },
      });
      source.enqueue(new TextEncoder().encode('{"invite":'));
      const pending = service.request(f.path + '/join', {
        method: 'POST',
        body,
        headers: { 'Content-Type': 'application/json' },
      });
      try {
        await delay(25);
        const response = await Promise.race([
          service.request(f.path + '/state', { token: f.ownerToken }),
          delay(1000).then(() => {
            throw new Error('Slow unauthenticated request blocked the room');
          }),
        ]);
        assert.equal(response.status, 200);
      } finally {
        source.enqueue(
          new TextEncoder().encode(JSON.stringify(secret()) + ',"token":' + JSON.stringify(secret()) + '}'),
        );
        source.close();
      }
      assert.equal((await pending).status, 403);
    });
    await t.test('redeems distinct edit/view invitations atomically and keeps management owner-only', async () => {
      editor = await inviteMember(service, f, 'editor');
      viewer = await inviteMember(service, f, 'viewer');
      assert.equal(
        (await service.request(f.path + '/invites', { method: 'POST', token: viewer.token, json: { role: 'editor' } }))
          .status,
        403,
      );
      assert.equal((await service.request(f.path + '/members', { token: editor.token })).status, 403);
      assert.equal(
        (
          await service.request(f.path + '/join', {
            method: 'POST',
            json: { invite: editor.invite.token, token: secret() },
          })
        ).status,
        403,
      );
      const retried = await successful(
        await service.request(f.path + '/join', {
          method: 'POST',
          json: { invite: editor.invite.token, token: editor.token },
        }),
      );
      assert.equal(retried.member.id, editor.member.id);
      const invite = await successful(
        await service.request(f.path + '/invites', { method: 'POST', token: f.ownerToken, json: { role: 'editor' } }),
        201,
      );
      const joins = await Promise.all(
        [secret(), secret()].map((token) =>
          service.request(f.path + '/join', { method: 'POST', json: { invite: invite.token, token } }),
        ),
      );
      assert.deepEqual(joins.map((response) => response.status).sort(), [201, 403]);
    });
    await t.test('authenticates sockets with a consumed origin-bound ticket before releasing state', async () => {
      ownerSocket = await socket(service, f, f.ownerToken);
      editorSocket = await socket(service, f, editor.token);
      const ownerState = await ownerSocket.wait((message) => message.type === 'state');
      const editorState = await editorSocket.wait((message) => message.type === 'state');
      assert.equal(ownerState.member.role, 'owner');
      assert.equal(editorState.member.role, 'editor');
      assert.equal(ownerState.documentVersion, 1);
      assert.equal(
        (
          await service.request(f.path + '/socket', {
            headers: {
              Upgrade: 'websocket',
              'Sec-WebSocket-Protocol': 'paint.v1, ticket.' + ownerSocket.ticket.ticket,
            },
          })
        ).status,
        403,
      );
      assert.equal(
        (
          await service.request(f.path + '/socket', {
            headers: { Upgrade: 'websocket', 'Sec-WebSocket-Protocol': 'paint.v1, ticket.' + secret() },
          })
        ).status,
        403,
      );
    });
    let committed;
    await t.test('the default 960 by 600 full-canvas fill survives authenticated socket delivery', async () => {
      const filled = await initialized(service, { width: 960, height: 600 });
      const observer = await inviteMember(service, filled, 'viewer');
      const sender = await socket(service, filled, filled.ownerToken);
      const receiver = await socket(service, filled, observer.token);
      await sender.wait((message) => message.type === 'state');
      const remote = cloneDoc(await receiver.wait((message) => message.type === 'state'));
      const rgba = new Uint8Array(960 * 600 * 4);
      for (let i = 0; i < rgba.length; i += 4) rgba.set([20, 80, 160, 255], i);
      const update = stroke(filled.doc, filled.layerId, 0, rgba, 960 * 600);
      const body = commitBody(update);
      sender.send(body);
      const received = await receiver.wait((message) => message.type === 'update' && message.id === body.id);
      Y.applyUpdate(remote, new Uint8Array(Buffer.from(received.update, 'base64')));
      const ack = await sender.wait((message) => message.type === 'ack' && message.id === body.id);
      assert.equal(ack.durable, true);
      assert.equal(ack.revision, 2);
      assert.equal(digest(remote.getArray('paint:raster:v1').get(0).patch.runs[0].rgba), digest(rgba));
      assert.equal(
        (await successful(await service.request(filled.path + '/state', { token: observer.token }))).revision,
        2,
      );
      sender.close();
      receiver.close();
      await Promise.all([sender.waitClosed(), receiver.waitClosed()]);
      remote.destroy();
      filled.doc.destroy();
    });
    await t.test(
      'persists before acknowledgements, broadcasts exact updates and deduplicates lost-ACK retry',
      async () => {
        committed = commitBody(stroke(f.doc, f.layerId));
        ownerSocket.send(committed);
        const ack = await ownerSocket.wait((message) => message.type === 'ack' && message.id === committed.id);
        const update = await editorSocket.wait((message) => message.type === 'update' && message.id === committed.id);
        assert.equal(ack.durable, true);
        assert.equal(update.durable, true);
        assert.equal(update.update, committed.update);
        assert.equal(ack.revision, 2);
        ownerSocket.send(committed);
        assert.deepEqual(
          await ownerSocket.wait((message) => message.type === 'ack' && message.id === committed.id),
          ack,
        );
        ownerSocket.send({ ...committed, update: b64(new Uint8Array([0, 0])) });
        assert.equal(
          (await ownerSocket.wait((message) => message.type === 'reject' && message.id === committed.id)).reason,
          'id-reused',
        );
        const state = await successful(await service.request(f.path + '/state', { token: editor.token }));
        assert.equal(state.revision, 2);
        assert.equal(cloneDoc(state).getArray('paint:raster:v1').length, 1);
      },
    );
    await t.test('viewer bypass attempts fail through both socket and direct mutation/asset HTTP routes', async () => {
      const viewSocket = await socket(service, f, viewer.token);
      const state = await viewSocket.wait((message) => message.type === 'state');
      const body = commitBody(stroke(cloneDoc(state), f.layerId, 2));
      viewSocket.send(body);
      assert.equal(
        (await viewSocket.wait((message) => message.type === 'reject' && message.id === body.id)).reason,
        'read-only',
      );
      assert.equal(
        (await service.request(f.path + '/commits', { method: 'POST', token: viewer.token, json: body })).status,
        403,
      );
      assert.equal(
        (
          await service.request(f.path + '/assets/' + f.asset, {
            method: 'PUT',
            token: viewer.token,
            body: f.bytes,
            headers: { 'Content-Type': 'application/vnd.paint.rgba', 'X-Paint-Width': '8', 'X-Paint-Height': '8' },
          })
        ).status,
        403,
      );
      assert.equal((await service.request(f.path + '/assets/' + f.asset, { token: viewer.token })).status, 200);
      viewSocket.close();
    });
    await t.test('rejects malformed/hidden/structural updates without poisoning the canonical document', async () => {
      const original = await successful(await service.request(f.path + '/state', { token: f.ownerToken }));
      const changes = [
        (doc) => doc.getMap('private-members').set('owner', true),
        (doc) => doc.getMap('paint:metadata:v1').set('header', { version: 1, width: 9, height: 8 }),
        (doc) => doc.getMap('paint:layers:v1').get(f.layerId).set('asset', null),
        (doc) => doc.getMap('paint:layers:v1').delete(f.layerId),
        (doc) =>
          doc.getArray('paint:raster:v1').push([
            {
              layerId: f.layerId,
              patch: { pixelCount: 64, runs: [{ start: 64, rgba: new Uint8Array([0, 0, 0, 255]) }] },
            },
          ]),
        (doc) => doc.getMap('paint:layers:v1').get(f.layerId).set('opacity', 4),
      ];
      for (const action of changes) {
        const local = cloneDoc(original);
        const response = await service.request(f.path + '/commits', {
          method: 'POST',
          token: editor.token,
          json: commitBody(change(local, () => action(local))),
        });
        assert.ok(response.status >= 400 && response.status < 500, await response.text());
        local.destroy();
      }
      const malformed = await service.request(f.path + '/commits', {
        method: 'POST',
        token: editor.token,
        json: commitBody(b64(new Uint8Array([255, 255]))),
      });
      assert.ok(malformed.status >= 400);
      const after = await successful(await service.request(f.path + '/state', { token: f.ownerToken }));
      assert.equal(after.update, original.update);
      assert.equal(after.revision, original.revision);
    });
    await t.test('merges independently edited layer properties and disconnected raster updates', async () => {
      const initial = await successful(await service.request(f.path + '/state', { token: f.ownerToken }));
      const a = cloneDoc(initial),
        b = cloneDoc(initial);
      const editA = commitBody(
        change(a, () => a.getMap('paint:layers:v1').get(f.layerId).set('name', 'Renamed together')),
      );
      const editB = commitBody(change(b, () => b.getMap('paint:layers:v1').get(f.layerId).set('opacity', 0.5)));
      await successful(
        await service.request(f.path + '/commits', { method: 'POST', token: f.ownerToken, json: editA }),
      );
      await successful(
        await service.request(f.path + '/commits', { method: 'POST', token: editor.token, json: editB }),
      );
      const offlineA = commitBody(stroke(a, f.layerId, 3, [0, 255, 0, 255]));
      const offlineB = commitBody(stroke(b, f.layerId, 4, [0, 0, 255, 255]));
      await successful(
        await service.request(f.path + '/commits', { method: 'POST', token: editor.token, json: offlineB }),
      );
      await successful(
        await service.request(f.path + '/commits', { method: 'POST', token: f.ownerToken, json: offlineA }),
      );
      const restored = cloneDoc(await successful(await service.request(f.path + '/state', { token: f.ownerToken })));
      assert.equal(restored.getMap('paint:layers:v1').get(f.layerId).get('name'), 'Renamed together');
      assert.equal(restored.getMap('paint:layers:v1').get(f.layerId).get('opacity'), 0.5);
      assert.equal(restored.getArray('paint:raster:v1').length, 3);
      a.destroy();
      b.destroy();
      restored.destroy();
    });
    await t.test('validates presence, uses authoritative identity and always delivers terminal clearing', async () => {
      const presence = {
        version: 1,
        user: { name: 'Editor', color: '#aabbcc' },
        tool: 'brush',
        cursor: { x: 4, y: 5 },
        selection: null,
        stroke: { id: 1, tool: 'brush', width: 3, color: '#aabbcc', opacity: 1, points: [{ x: 4, y: 5 }] },
      };
      editorSocket.send({ v: 1, type: 'presence', presence });
      const remote = await ownerSocket.wait(
        (message) => message.type === 'presence' && message.member.id === editor.member.id,
      );
      assert.equal(remote.member.role, 'editor');
      assert.deepEqual(remote.presence, presence);
      const longest = {
        ...presence,
        stroke: { ...presence.stroke, points: Array.from({ length: 128 }, (_, i) => ({ x: i / 16, y: i / 32 })) },
      };
      editorSocket.send({ v: 1, type: 'presence', presence: longest });
      assert.equal(
        (
          await ownerSocket.wait(
            (message) => message.type === 'presence' && message.presence?.stroke?.points.length === 128,
          )
        ).presence.stroke.points.length,
        128,
      );
      editorSocket.send({ v: 1, type: 'presence', presence: { ...presence, cursor: { x: 100, y: 0 } } });
      assert.equal(
        (await editorSocket.wait((message) => message.type === 'reject' && message.reason === 'invalid-presence'))
          .reason,
        'invalid-presence',
      );
      for (let i = 0; i < 35; i++) editorSocket.send({ v: 1, type: 'presence', presence });
      editorSocket.send({ v: 1, type: 'presence', presence: { ...presence, stroke: null } });
      await ownerSocket.wait(
        (message) =>
          message.type === 'presence' &&
          message.member.id === editor.member.id &&
          message.presence?.stroke === null &&
          message.presence?.cursor !== null,
      );
      editorSocket.send({ v: 1, type: 'presence', presence: null });
      await ownerSocket.wait(
        (message) => message.type === 'presence' && message.member.id === editor.member.id && message.presence === null,
      );
    });
    let stateBeforeRestart;
    await t.test(
      'restores persisted update logs and receipts after every client closes and the runtime restarts',
      async () => {
        stateBeforeRestart = await successful(await service.request(f.path + '/state', { token: f.ownerToken }));
        ownerSocket.close();
        editorSocket.close();
        await service.restart();
        const fresh = await successful(await service.request(f.path + '/state', { token: viewer.token }));
        assert.equal(fresh.update, stateBeforeRestart.update);
        assert.equal(fresh.revision, stateBeforeRestart.revision);
        const ack = await successful(
          await service.request(f.path + '/commits', { method: 'POST', token: f.ownerToken, json: committed }),
        );
        assert.equal(ack.revision, 2);
        assert.equal((await service.request(f.path + '/assets/' + f.asset, { token: viewer.token })).status, 200);
      },
    );
    await t.test(
      'checkpoint folding retains Yjs identities, history and retry receipts across another runtime restart',
      async () => {
        const state = await successful(await service.request(f.path + '/state', { token: f.ownerToken }));
        const checkpoint = { v: 1, id: randomUUID(), expectedRevision: state.revision };
        const ack = await successful(
          await service.request(f.path + '/checkpoint', { method: 'POST', token: f.ownerToken, json: checkpoint }),
        );
        assert.equal(ack.durable, true);
        await service.restart();
        const fresh = await successful(await service.request(f.path + '/state', { token: f.ownerToken }));
        assert.equal(fresh.update, state.update);
        assert.equal(fresh.revision, ack.revision);
        assert.deepEqual(
          await successful(
            await service.request(f.path + '/checkpoint', { method: 'POST', token: f.ownerToken, json: checkpoint }),
          ),
          ack,
        );
      },
    );
    await t.test('revocation closes active sessions and immediately denies assets and queued edits', async () => {
      const peer = await socket(service, f, editor.token);
      await peer.wait((message) => message.type === 'state');
      assert.equal(
        (await service.request(f.path + '/members/' + editor.member.id, { method: 'DELETE', token: f.ownerToken }))
          .status,
        204,
      );
      assert.equal((await peer.wait((message) => message.type === 'access-denied')).reason, 'access-changed');
      assert.equal(await peer.waitClosed(), 4403);
      assert.equal((await service.request(f.path + '/assets/' + f.asset, { token: editor.token })).status, 403);
      assert.equal(
        (await service.request(f.path + '/commits', { method: 'POST', token: editor.token, json: committed })).status,
        403,
      );
      const invite = await successful(
        await service.request(f.path + '/invites', { method: 'POST', token: f.ownerToken, json: { role: 'editor' } }),
        201,
      );
      assert.equal(
        (await service.request(f.path + '/invites/' + invite.id, { method: 'DELETE', token: f.ownerToken })).status,
        204,
      );
      assert.equal(
        (await service.request(f.path + '/join', { method: 'POST', json: { invite: invite.token, token: secret() } }))
          .status,
        403,
      );
    });
    await t.test('expiry is enforced on existing sockets and private reads, not only admission', async () => {
      await successful(
        await service.request(f.path + '/members/' + viewer.member.id, {
          method: 'PATCH',
          token: f.ownerToken,
          json: { role: 'viewer', expiresAt: Date.now() + 1300 },
        }),
      );
      const peer = await socket(service, f, viewer.token);
      await peer.wait((message) => message.type === 'state');
      await delay(1400);
      assert.equal((await service.request(f.path + '/assets/' + f.asset, { token: viewer.token })).status, 403);
      if (!peer.closed) peer.send({ v: 1, type: 'presence', presence: null });
      assert.equal(await peer.waitClosed(), 4403);
    });
    await t.test('abandoned uploads can be deleted while pinned project assets stay protected', async () => {
      const bytes = new Uint8Array(4),
        asset = digest(bytes);
      await successful(
        await service.request(f.path + '/assets/' + asset, {
          method: 'PUT',
          token: f.ownerToken,
          body: bytes,
          headers: { 'Content-Type': 'application/vnd.paint.rgba', 'X-Paint-Width': '1', 'X-Paint-Height': '1' },
        }),
        201,
      );
      assert.equal(
        (await service.request(f.path + '/assets/' + asset, { method: 'DELETE', token: f.ownerToken })).status,
        204,
      );
      assert.equal((await service.request(f.path + '/assets/' + asset, { token: f.ownerToken })).status, 404);
    });
    await t.test('streams the full supported 8-million-pixel asset without raising the canvas limit', async () => {
      const large = await initialized(service, { width: 4000, height: 2000 });
      const response = await service.request(large.path + '/assets/' + large.asset, { token: large.ownerToken });
      assert.equal(response.status, 200);
      assert.equal(digest(new Uint8Array(await response.arrayBuffer())), large.asset);
      assert.equal(
        (
          await service.request(large.path + '/assets/' + secret(), {
            method: 'PUT',
            token: large.ownerToken,
            body: new Uint8Array(4),
            headers: {
              'Content-Type': 'application/vnd.paint.rgba',
              'X-Paint-Width': '8000001',
              'X-Paint-Height': '1',
            },
          })
        ).status,
        413,
      );
      large.doc.destroy();
    });
    await t.test('initialization rejects missing immutable assets and never publishes a partial room', async () => {
      const empty = await reserved(service);
      const local = new Y.Doc();
      local.getMap('paint:metadata:v1').set('header', { version: 1, width: 8, height: 8 });
      local.getMap('paint:layers:v1').set(
        f.layerId,
        new Y.Map(
          Object.entries({
            name: 'Missing',
            visible: true,
            locked: false,
            opacity: 1,
            blend: 'source-over',
            asset: secret(),
            order: 0,
          }),
        ),
      );
      assert.equal(
        (
          await service.request(empty.path + '/initialize', {
            method: 'POST',
            token: empty.ownerToken,
            json: { v: 1, id: randomUUID(), update: b64(Y.encodeStateAsUpdate(local)) },
          })
        ).status,
        400,
      );
      assert.equal(
        (await successful(await service.request(empty.path + '/session', { token: empty.ownerToken }))).initialized,
        false,
      );
      assert.equal((await service.request(empty.path + '/state', { token: empty.ownerToken })).status, 409);
      local.destroy();
    });
    await t.test('rejects unresolved Yjs dependencies and enforces shared HTTP/socket rate budgets', async () => {
      const original = await successful(await service.request(f.path + '/state', { token: f.ownerToken }));
      const disconnected = cloneDoc(original);
      stroke(disconnected, f.layerId, 5);
      const missingPredecessor = commitBody(stroke(disconnected, f.layerId, 6));
      assert.equal(
        (await service.request(f.path + '/commits', { method: 'POST', token: f.ownerToken, json: missingPredecessor }))
          .status,
        400,
      );
      assert.equal(
        (await successful(await service.request(f.path + '/state', { token: f.ownerToken }))).update,
        original.update,
      );
      const oversized = { v: 1, type: 'commit', id: randomUUID(), update: 'A'.repeat(5_600_000) };
      assert.equal(
        (await service.request(f.path + '/commits', { method: 'POST', token: f.ownerToken, json: oversized })).status,
        413,
      );
      const peer = await socket(service, f, f.ownerToken);
      await peer.wait((message) => message.type === 'state');
      const statuses = [];
      for (let i = 0; i < 40; i++)
        statuses.push(
          (
            await service.request(f.path + '/commits', {
              method: 'POST',
              token: f.ownerToken,
              json: commitBody(b64(new Uint8Array([0, 0]))),
            })
          ).status,
        );
      assert.ok(statuses.includes(429));
      // A handshake can legitimately refill this token bucket. Open first and send a
      // bounded burst below the separate socket capacity to exercise the shared limit.
      const burst = Array.from({ length: 8 }, () => commitBody(b64(new Uint8Array([0, 0]))));
      for (const body of burst) peer.send(body);
      const replies = await Promise.all(
        burst.map((body) => peer.wait((message) => ['ack', 'reject'].includes(message.type) && message.id === body.id)),
      );
      assert.ok(replies.some((message) => message.type === 'reject' && message.reason === 'edit-rate-limit'));
      peer.close();
      disconnected.destroy();
    });
    await t.test(
      'persists a near-limit raster delta in SQLite and restores it at the same service origin',
      async () => {
        const large = await initialized(service, { width: 1024, height: 1024 });
        const rgba = new Uint8Array(3_900_000);
        for (let i = 0; i < rgba.length; i += 4) {
          rgba[i] = 45;
          rgba[i + 1] = 91;
          rgba[i + 2] = 173;
          rgba[i + 3] = 255;
        }
        const update = stroke(large.doc, large.layerId, 0, rgba, 1024 * 1024);
        assert.ok(Buffer.from(update, 'base64').length > 3_800_000);
        assert.ok(Buffer.from(update, 'base64').length < 4_194_304);
        const body = commitBody(update);
        const ack = await successful(
          await service.request(large.path + '/commits', { method: 'POST', token: large.ownerToken, json: body }),
        );
        assert.equal(ack.revision, 2);
        const before = (await service.runtime.ready).origin;
        await service.restart();
        assert.equal((await service.runtime.ready).origin, before);
        const restored = cloneDoc(
          await successful(await service.request(large.path + '/state', { token: large.ownerToken })),
        );
        const operations = restored.getArray('paint:raster:v1').toArray();
        assert.equal(operations.length, 1);
        assert.equal(digest(operations[0].patch.runs[0].rgba), digest(rgba));
        assert.deepEqual(
          await successful(
            await service.request(large.path + '/commits', { method: 'POST', token: large.ownerToken, json: body }),
          ),
          ack,
        );
        restored.destroy();
        large.doc.destroy();
      },
    );
    f.doc.destroy();
  },
);
