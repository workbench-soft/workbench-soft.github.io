import { afterEach, describe, expect, it } from 'vitest';
import { editorFixture, inkId, sharedFixtureDocument } from './editor-connection-fixture';
import { getEditorStatus } from './editor-status';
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
  it('blocks viewer and direct malformed property requests before mutation and ignores no-ops', async () => {
    const peer = create();
    await peer.mount();
    peer.commands().layers!.update(inkId, { name: 'Ink' });
    peer.commands().layers!.move(inkId, inkId);
    expect(peer.commands().canUndo()).toBe(false);
    expect(getEditorStatus(peer.target).getSnapshot()?.pendingOperations).toBe(0);
    expect(() => peer.commands().layers!.update(inkId, { asset: 'a'.repeat(64) } as never)).toThrow('Unsupported');
    expect(() => peer.commands().layers!.update(inkId, { opacity: NaN })).toThrow();
    peer.role('viewer');
    expect(peer.commands().layers!.access()).toEqual({ allowed: false, reason: 'View-only shared project.' });
    expect(() => peer.commands().layers!.update(inkId, { locked: true })).toThrow('View-only');
    expect(() => peer.commands().layers!.move(inkId, otherId)).toThrow('View-only');
    expect(createSharedMetadata(peer.doc).snapshot().layers[0]).toMatchObject({
      name: 'Ink',
      locked: false,
      opacity: 1,
    });
  });

  it('denies direct metadata commands when the authority getter throws after revocation', async () => {
    let revoked = false;
    const peer = editorFixture(
      documentWithLayers(),
      {
        role: () => {
          if (revoked) throw new Error('Access revoked');
          return 'editor';
        },
      },
      true,
    );
    peers.push(peer);
    await peer.mount();
    revoked = true;
    expect(peer.commands().layers!.access().allowed).toBe(false);
    expect(() => peer.commands().layers!.update(inkId, { name: 'Denied' })).toThrow('View-only');
    expect(() => peer.connection.refresh()).not.toThrow();
    expect(peer.commands().access('brush').allowed).toBe(false);
    expect(peer.commands().access('hand').allowed).toBe(true);
    expect(createSharedMetadata(peer.doc).snapshot().layers[0]!.name).toBe('Ink');
  });
});
