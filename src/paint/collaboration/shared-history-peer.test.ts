import { describe, expect, it } from 'vitest';
import { exchange, inkId, peerDocument, sharedFixtureDocument } from './editor-connection-fixture';
import { createSharedHistory } from './shared-history';
import { createSharedMetadata } from './shared-metadata';

describe('One local history for shared pixels and layer properties', () => {
  it('preserves a peer overwrite of the same field and a peer edit of a different field', () => {
    const a = sharedFixtureDocument();
    const b = peerDocument(a);
    const history = createSharedHistory(a, true);
    const first = createSharedMetadata(a, history.origin);
    const second = createSharedMetadata(b);
    first.update(inkId, { opacity: 0.3 });
    exchange(a, b);
    second.update(inkId, { opacity: 0.6 });
    exchange(a, b);
    history.undo();
    exchange(a, b);
    expect(first.snapshot().layers[0]!.opacity).toBe(0.6);
    first.update(inkId, { name: 'Local name' });
    exchange(a, b);
    second.update(inkId, { locked: true });
    exchange(a, b);
    history.undo();
    exchange(a, b);
    expect(first.snapshot().layers[0]).toMatchObject({ name: 'Ink', locked: true, opacity: 0.6 });
    expect(first.snapshot()).toEqual(second.snapshot());
    history.destroy();
    a.destroy();
    b.destroy();
  });

  it('links repeated field edits through undo and redo, then invalidates redo after a peer overwrite', () => {
    const doc = sharedFixtureDocument();
    const peer = peerDocument(doc);
    const history = createSharedHistory(doc, true);
    const metadata = createSharedMetadata(doc, history.origin);
    metadata.update(inkId, { name: 'First' });
    metadata.update(inkId, { name: 'Second' });
    history.undo();
    expect(metadata.snapshot().layers[0]!.name).toBe('First');
    history.undo();
    expect(metadata.snapshot().layers[0]!.name).toBe('Ink');
    history.redo();
    history.redo();
    expect(metadata.snapshot().layers[0]!.name).toBe('Second');
    history.undo();
    exchange(doc, peer);
    createSharedMetadata(peer).update(inkId, { name: 'Peer' });
    exchange(doc, peer);
    expect(history.redo()).toBe(false);
    expect(metadata.snapshot().layers[0]!.name).toBe('Peer');
    expect(history.canRedo()).toBe(false);
    history.destroy();
    doc.destroy();
    peer.destroy();
  });

  it('preserves a peer replacement whose visible value equals the prior local value', () => {
    const doc = sharedFixtureDocument();
    const peer = peerDocument(doc);
    const history = createSharedHistory(doc, true);
    const metadata = createSharedMetadata(doc, history.origin);
    const remote = createSharedMetadata(peer);
    metadata.update(inkId, { opacity: 0.3 });
    exchange(doc, peer);
    remote.update(inkId, { opacity: 0.6 });
    remote.update(inkId, { opacity: 0.3 });
    exchange(doc, peer);
    expect(history.undo()).toBe(false);
    expect(metadata.snapshot().layers[0]!.opacity).toBe(0.3);
    expect(history.canRedo()).toBe(false);
    history.destroy();
    doc.destroy();
    peer.destroy();
  });
});
