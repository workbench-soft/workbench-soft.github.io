import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { deleteLayer, insertLayer, moveLayer, patchLayer, toggleLayer } from './engine/layer-stack';

function layer(id: number, locked = false) {
  return { id, name: String(id), visible: true, locked, opacity: 1, canvas: {} };
}

describe('Paint layer stack', () => {
  it('patches only the target and retains shared raster references', () => {
    const layers = [layer(1), layer(2)];
    const next = patchLayer(layers, 2, { name: 'Renamed', opacity: 0.5 });
    expect(next[0]).toBe(layers[0]);
    expect(next[1]).not.toBe(layers[1]);
    expect(next[1]?.canvas).toBe(layers[1]?.canvas);
    expect(next[1]).toMatchObject({ name: 'Renamed', opacity: 0.5 });
    expect(layers[1]).toMatchObject({ name: '2', opacity: 1 });
  });

  it('toggles visibility and lock without changing old snapshots', () => {
    const layers = [layer(1), layer(2)];
    const hidden = toggleLayer(layers, 2, 'visible');
    const locked = toggleLayer(hidden, 2, 'locked');
    expect(locked[1]).toMatchObject({ visible: false, locked: true });
    expect(layers[1]).toMatchObject({ visible: true, locked: false });
    expect(locked[0]).toBe(layers[0]);
  });

  it('reorders layers in both directions without copying raster data', () => {
    const layers = [layer(1), layer(2), layer(3)];
    const moved = moveLayer(layers, 1, 3)!;
    expect(moved.map((item) => item.id)).toEqual([2, 3, 1]);
    expect(moved[2]).toBe(layers[0]);
    expect(moveLayer(moved, 1, 2)).toEqual(layers);
    expect(moveLayer(layers, 1, 1)).toBeNull();
    expect(moveLayer(layers, 1, 9)).toBeNull();
    expect(moveLayer(layers, 9, 1)).toBeNull();
  });

  it('inserts above the active layer and preserves ordering and identity', () => {
    const layers = [layer(1), layer(3)];
    const item = layer(2);
    const next = insertLayer(layers, 1, item);
    expect(next.map((entry) => entry.id)).toEqual([1, 2, 3]);
    expect(next[1]).toBe(item);
    expect(next[2]).toBe(layers[1]);
    expect(layers).toHaveLength(2);
  });

  it('selects the adjacent layer when deleting and protects locked and last layers', () => {
    const layers = [layer(1), layer(2), layer(3)];
    expect(deleteLayer(layers, 2)).toEqual({ layers: [layers[0], layers[2]], activeId: 3 });
    expect(deleteLayer(layers, 3)).toEqual({ layers: [layers[0], layers[1]], activeId: 2 });
    expect(deleteLayer([layer(1)], 1)).toBeNull();
    expect(deleteLayer([layer(1), layer(2, true)], 2)).toBeNull();
    expect(deleteLayer(layers, 9)).toBeNull();
    expect(layers).toHaveLength(3);
  });
});

it('keeps the standalone layer stack runtime synchronized with TypeScript', () => {
  const source = readFileSync(new URL('./engine/layer-stack.ts', import.meta.url), 'utf8');
  const runtime = readFileSync(new URL('../../public/paint/modules/layer-stack.js', import.meta.url), 'utf8');
  const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
  const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
  expect(compile(runtime)).toBe(compile(source));
});
