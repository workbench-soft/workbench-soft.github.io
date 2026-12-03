import * as Y from 'yjs';
import { describe, expect, it } from 'vitest';
import { createSharedMetadata } from './shared-metadata';
import type { SharedLayer } from './layer-metadata';

const aId = 'a'.repeat(32);
const bId = 'b'.repeat(32);
const header = { version: 1, width: 960, height: 600 } as const;

function layer(id: string, order: number): SharedLayer {
  return { id, order, name: 'Layer', visible: true, locked: false, opacity: 1, blend: 'source-over', asset: null };
}

function sync(a: Y.Doc, b: Y.Doc) {
  const updateA = Y.encodeStateAsUpdate(a, Y.encodeStateVector(b));
  const updateB = Y.encodeStateAsUpdate(b, Y.encodeStateVector(a));
  Y.applyUpdate(a, updateB);
  Y.applyUpdate(b, updateA);
}

describe('Paint shared document metadata', () => {
  it('converges concurrent independent properties and tied layer positions after restoration', () => {
    const a = new Y.Doc();
    const b = new Y.Doc();
    const first = createSharedMetadata(a);
    const second = createSharedMetadata(b);
    first.initialize(header);
    first.add(layer(aId, 0));
    sync(a, b);
    first.add(layer(bId, 0));
    first.update(aId, { name: 'Ink' });
    second.update(aId, { opacity: 0.4, locked: true });
    sync(a, b);
    expect(second.snapshot()).toEqual(first.snapshot());
    expect(first.snapshot().layers.map((item) => item.id)).toEqual([aId, bId]);
    expect(first.snapshot().layers[0]).toMatchObject({ name: 'Ink', opacity: 0.4, locked: true });
    const restored = new Y.Doc();
    Y.applyUpdate(restored, Y.encodeStateAsUpdate(a));
    expect(createSharedMetadata(restored).snapshot()).toEqual(first.snapshot());
    a.destroy();
    b.destroy();
    restored.destroy();
  });

  it('validates changes before mutation and notifies once per transaction', () => {
    const doc = new Y.Doc();
    const metadata = createSharedMetadata(doc);
    expect(() => metadata.initialize({ ...header, width: 100000 })).toThrow();
    metadata.initialize(header);
    metadata.add(layer(aId, 0));
    const notifications: unknown[] = [];
    const stop = metadata.subscribe(() => notifications.push(metadata.snapshot()));
    expect(() => metadata.update(aId, { opacity: NaN })).toThrow();
    expect(() => metadata.add(layer(aId, 1))).toThrow();
    expect(() => metadata.remove(aId)).toThrow();
    expect(notifications).toHaveLength(0);
    metadata.update(aId, { visible: false, name: 'New' });
    expect(notifications).toHaveLength(1);
    metadata.add(layer(bId, 1));
    metadata.move(bId, -1);
    expect(metadata.snapshot().layers[0].id).toBe(bId);
    metadata.remove(aId);
    stop();
    metadata.update(bId, { opacity: 0.5 });
    expect(notifications).toHaveLength(4);
    doc.destroy();
  });

  it('rejects a merged layer count above the canvas memory budget', () => {
    const a = new Y.Doc();
    const b = new Y.Doc();
    const first = createSharedMetadata(a);
    const second = createSharedMetadata(b);
    first.initialize({ version: 1, width: 4000, height: 2000 });
    for (let i = 0; i < 3; i++) first.add(layer(i.toString(16).repeat(32), i));
    sync(a, b);
    first.add(layer(aId, 3));
    second.add(layer(bId, 3));
    expect(() => first.add(layer(bId, 4))).toThrow();
    sync(a, b);
    expect(() => first.snapshot()).toThrow();
    expect(() => second.snapshot()).toThrow();
    a.destroy();
    b.destroy();
  });
});
