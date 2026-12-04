import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { editorFixture, inkId, sharedFixtureDocument } from './editor-connection-fixture';
import { createSharedMetadata } from './shared-metadata';

const otherId = 'f'.repeat(32);
const peers: ReturnType<typeof editorFixture>[] = [];
function documentWithLayers() {
  const doc = sharedFixtureDocument();
  createSharedMetadata(doc).add({
    id: otherId,
    name: 'Other',
    visible: true,
    locked: false,
    opacity: 1,
    blend: 'source-over',
    asset: null,
    order: 1,
  });
  return doc;
}
const create = (doc = documentWithLayers()) => {
  const peer = editorFixture(doc, {}, true);
  peers.push(peer);
  return peer;
};
afterEach(() => {
  for (const peer of peers.splice(0)) peer.dispose();
});

describe('Shared existing-layer metadata integration', () => {
  it.each(['membership', 'asset', 'dimensions'])('still freezes unsupported %s changes', async (kind) => {
    const peer = create();
    await peer.mount();
    if (kind === 'membership') createSharedMetadata(peer.doc).remove(otherId);
    else if (kind === 'asset')
      peer.doc.getMap<Y.Map<unknown>>('paint:layers:v1').get(inkId)!.set('asset', 'a'.repeat(64));
    else peer.doc.getMap('paint:metadata:v1').set('header', { version: 1, width: 5, height: 2 });
    expect(peer.connection.getSnapshot().status).toBe('blocked');
    expect(peer.commands().layers!.access().allowed).toBe(false);
    expect(peer.updateLayers).not.toHaveBeenCalled();
    expect(peer.errors).toHaveBeenCalledOnce();
  });

  it('freezes a failed atomic metadata projection and disposes its pending queue', async () => {
    const peer = create();
    await peer.mount();
    peer.updateLayers.mockImplementationOnce(() => {
      throw new Error('Surface changed');
    });
    createSharedMetadata(peer.doc).update(inkId, { name: 'Remote name' });
    expect(peer.connection.getSnapshot().status).toBe('blocked');
    expect(peer.errors).toHaveBeenCalledOnce();
    peer.commands().flush();
    expect(peer.updateLayers).toHaveBeenCalledOnce();
  });
});
