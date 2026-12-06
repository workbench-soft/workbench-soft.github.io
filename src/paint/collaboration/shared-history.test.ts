import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { inkId, sharedFixtureDocument } from './editor-connection-fixture';
import { createSharedHistory } from './shared-history';
import { createSharedMetadata } from './shared-metadata';
import { createSharedRasterDocument } from './shared-raster';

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
