import * as Y from 'yjs';
import { describe, expect, it } from 'vitest';
import { createSharedRasterDocument } from './shared-raster';

function patch(start: number, red: number) {
  return { pixelCount: 2, runs: [{ start, rgba: new Uint8Array([red, 0, 0, 255]) }] };
}

function sync(a: Y.Doc, b: Y.Doc) {
  const updateA = Y.encodeStateAsUpdate(a, Y.encodeStateVector(b));
  const updateB = Y.encodeStateAsUpdate(b, Y.encodeStateVector(a));
  Y.applyUpdate(a, updateB);
  Y.applyUpdate(b, updateA);
}

describe('Paint Yjs raster convergence', () => {
  it('merges concurrent edits and keeps remote operations on local undo/redo', () => {
    const a = new Y.Doc();
    const b = new Y.Doc();
    const first = createSharedRasterDocument(a);
    const second = createSharedRasterDocument(b);
    const base = new Uint8ClampedArray(8);
    first.append('ink', patch(0, 100));
    second.append('ink', patch(1, 200));
    sync(a, b);
    const both = new Uint8ClampedArray([100, 0, 0, 255, 200, 0, 0, 255]);
    expect(first.render('ink', base)).toEqual(both);
    expect(second.render('ink', base)).toEqual(both);
    expect(first.canUndo()).toBe(true);
    first.undo();
    sync(a, b);
    expect(second.render('ink', base)).toEqual(new Uint8ClampedArray([0, 0, 0, 0, 200, 0, 0, 255]));
    expect(first.canRedo()).toBe(true);
    first.redo();
    sync(a, b);
    expect(second.render('ink', base)).toEqual(both);
    expect(base).toEqual(new Uint8ClampedArray(8));
    first.destroy();
    second.destroy();
    a.destroy();
    b.destroy();
  });

  it('converges for overlapping edits, isolates layers, and restores from an update', () => {
    const a = new Y.Doc();
    const b = new Y.Doc();
    const first = createSharedRasterDocument(a);
    const second = createSharedRasterDocument(b);
    const base = new Uint8ClampedArray(8);
    first.append('ink', patch(0, 100));
    second.append('ink', patch(0, 200));
    second.append('other', patch(1, 30));
    sync(a, b);
    expect(first.render('ink', base)).toEqual(second.render('ink', base));
    expect(first.render('ink', base)[4]).toBe(0);
    const restored = new Y.Doc();
    Y.applyUpdate(restored, Y.encodeStateAsUpdate(a));
    const third = createSharedRasterDocument(restored);
    expect(third.render('ink', base)).toEqual(first.render('ink', base));
    expect(third.canUndo()).toBe(false);
    first.destroy();
    second.destroy();
    third.destroy();
    a.destroy();
    b.destroy();
    restored.destroy();
  });

  it('copies local patch bytes and rejects invalid input before changing the CRDT', () => {
    const doc = new Y.Doc();
    const editor = createSharedRasterDocument(doc);
    const value = patch(0, 50);
    editor.append('ink', value);
    value.runs[0].rgba.fill(0);
    expect(editor.render('ink', new Uint8ClampedArray(8))[0]).toBe(50);
    expect(() => editor.append('ink', patch(2, 50))).toThrow();
    expect(() => editor.append('', value)).toThrow();
    expect(doc.getArray('paint:raster:v1').length).toBe(1);
    editor.destroy();
    doc.destroy();
  });
});
