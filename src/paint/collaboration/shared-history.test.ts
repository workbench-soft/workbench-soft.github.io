import * as Y from 'yjs';
import { describe, expect, it } from 'vitest';
import { createSharedHistory } from './shared-history';
import { createSharedRasterDocument } from './shared-raster';
import { createSharedMetadata } from './shared-metadata';
import { exchange, inkId, peerDocument, sharedFixtureDocument } from './editor-connection-fixture';

const patch = (start: number, red: number) => ({
  pixelCount: 8,
  runs: [{ start, rgba: new Uint8Array([red, 0, 0, 255]) }],
});

describe('One local history for shared pixels and layer properties', () => {
  it('undoes interleaved raster and metadata commands in chronological order', () => {
    const doc = sharedFixtureDocument();
    const history = createSharedHistory(doc, true);
    const raster = createSharedRasterDocument(doc, history);
    const metadata = createSharedMetadata(doc, history.origin);
    const base = new Uint8ClampedArray(32);
    raster.append(inkId, patch(0, 100));
    metadata.update(inkId, { name: 'Named ink', opacity: 0.5 });
    raster.append(inkId, patch(1, 200));
    raster.undo();
    expect(raster.render(inkId, base)[4]).toBe(0);
    expect(metadata.snapshot().layers[0]!.name).toBe('Named ink');
    raster.undo();
    expect(metadata.snapshot().layers[0]).toMatchObject({ name: 'Ink', opacity: 1 });
    expect(raster.render(inkId, base)[0]).toBe(100);
    raster.undo();
    expect(raster.render(inkId, base)).toEqual(base);
    expect(history.canUndo()).toBe(false);
    raster.redo();
    raster.redo();
    raster.redo();
    expect(metadata.snapshot().layers[0]).toMatchObject({ name: 'Named ink', opacity: 0.5 });
    expect(raster.render(inkId, base)[4]).toBe(200);
    raster.destroy();
    history.destroy();
    doc.destroy();
  });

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

  it('keeps no-op updates out of history and rejects cross-document history injection', () => {
    const doc = sharedFixtureDocument();
    const history = createSharedHistory(doc, true);
    const metadata = createSharedMetadata(doc, history.origin);
    metadata.update(inkId, { name: 'Ink' });
    metadata.move(inkId, 0);
    expect(history.canUndo()).toBe(false);
    const other = new Y.Doc();
    expect(() => createSharedRasterDocument(other, history)).toThrow('different document');
    history.destroy();
    doc.destroy();
    other.destroy();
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

  it('clears raster redo when a new metadata command starts a different history branch', () => {
    const doc = sharedFixtureDocument();
    const history = createSharedHistory(doc, true);
    const raster = createSharedRasterDocument(doc, history);
    raster.append(inkId, patch(0, 100));
    history.undo();
    createSharedMetadata(doc, history.origin).update(inkId, { opacity: 0.5 });
    expect(history.canRedo()).toBe(false);
    history.undo();
    history.redo();
    expect(history.redo()).toBe(false);
    expect(raster.render(inkId, new Uint8ClampedArray(32))[0]).toBe(0);
    raster.destroy();
    history.destroy();
    doc.destroy();
  });
});
