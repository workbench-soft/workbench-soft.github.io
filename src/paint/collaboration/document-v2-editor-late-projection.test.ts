import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { v2EditorFixture } from './document-v2-editor-fixture';
import { v2Layer, v2Operations, v2PeerDocument } from './document-v2-fixture';
import { deferred } from './room-session-fixture';

const peers: ReturnType<typeof v2EditorFixture>[] = [];
afterEach(async () => {
  for (const peer of peers.splice(0)) await peer.dispose();
});
const fixture = (options: Parameters<typeof v2EditorFixture>[0] = {}) => {
  const value = v2EditorFixture(options);
  peers.push(value);
  return value;
};

describe('Version two staged editor lifecycle', () => {
  it('ignores a late immutable projection after the connection has detached', async () => {
    const f = fixture();
    await f.mount();
    const digest = await f.stageAsset({ kind: 'rgba', width: 1, height: 1, bytes: new Uint8Array([5, 6, 7, 255]) });
    const gate = deferred(),
      started = deferred();
    f.readAsset.mockImplementationOnce(async (id) => {
      started.resolve();
      await gate.promise;
      return new Uint8Array(f.assets.get(id)!);
    });
    const peer = v2PeerDocument(f.doc);
    v2Operations(peer).push([
      {
        id: crypto.randomUUID(),
        author: '00000000-0000-4000-8000-000000000002',
        epoch: 1,
        layerId: v2Layer,
        kind: 'result',
        asset: digest,
        rect: { x: 0, y: 0, w: 1, h: 1 },
        mask: null,
        object: null,
        basedOnRevision: 1,
      },
    ]);
    Y.applyUpdate(f.doc, Y.encodeStateAsUpdate(peer));
    await started.promise;
    await f.connection.dispose();
    gate.resolve();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(f.replaceDocument).not.toHaveBeenCalled();
    expect(f.detach).toHaveBeenCalledTimes(1);
    expect(f.errors).not.toHaveBeenCalled();
    peer.destroy();
  });
});
