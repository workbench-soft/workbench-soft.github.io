import { describe, expect, it } from 'vitest';
import { projectSharedLayerMetadata } from './engine/shared-layer-projection';
import type { SharedLayer } from './collaboration/layer-metadata';

const blends = new Set(['source-over', 'multiply']);
const metadata = (id: string, order: number): SharedLayer => ({
  id: id.repeat(32),
  name: id,
  order,
  asset: null,
  visible: true,
  locked: false,
  opacity: 1,
  blend: 'source-over',
});
function fixture() {
  const initial = [metadata('a', 0), metadata('b', 1)];
  const layers = initial.map((layer, id) => ({
    ...layer,
    id,
    layerKey: layer.id,
    sharedAsset: null,
    canvas: { identity: id } as unknown as HTMLCanvasElement,
  }));
  return { initial, layers };
}

describe('shared layer metadata projection', () => {
  it('reorders and patches metadata while retaining local IDs and every Canvas', () => {
    const { initial, layers } = fixture();
    const next = projectSharedLayerMetadata(
      layers,
      [{ ...initial[1]!, order: -1, name: 'Renamed', opacity: 0.5, blend: 'multiply' }, initial[0]!],
      blends,
    );
    expect(next.map((layer) => layer.id)).toEqual([1, 0]);
    expect(next[0]).toMatchObject({ name: 'Renamed', opacity: 0.5, blend: 'multiply' });
    expect(next[0]!.canvas).toBe(layers[1]!.canvas);
    expect(next[1]).toBe(layers[0]);
    expect(layers[1]!.name).toBe('b');
    expect(
      projectSharedLayerMetadata(
        next,
        [{ ...initial[1]!, order: -1, name: 'Renamed', opacity: 0.5, blend: 'multiply' }, initial[0]!],
        blends,
      ),
    ).toBe(next);
  });

  it('rejects changed membership, duplicate IDs, assets and invalid properties atomically', () => {
    const { initial, layers } = fixture();
    const attempts = [
      initial.slice(1),
      [initial[0]!, initial[0]!],
      [initial[0]!, { ...initial[1]!, asset: 'f'.repeat(64) }],
      [initial[0]!, { ...initial[1]!, opacity: NaN }],
      [initial[0]!, { ...initial[1]!, blend: 'invalid' }],
      [initial[0]!, { ...initial[1]!, name: '' }],
    ];
    for (const attempt of attempts)
      expect(() => projectSharedLayerMetadata(layers, attempt as SharedLayer[], blends)).toThrow();
    expect(layers.map((layer) => [layer.name, layer.opacity])).toEqual([
      ['a', 1],
      ['b', 1],
    ]);
    expect(projectSharedLayerMetadata(layers, initial, blends)).toBe(layers);
  });
});
