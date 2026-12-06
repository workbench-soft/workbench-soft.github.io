import { describe, expect, it } from 'vitest';
import { sharedLayerOrder } from './layer-order';
import { compareLayers, type SharedLayer } from './layer-metadata';

const layer = (id: string, order: number): SharedLayer => ({
  id: id.repeat(32),
  order,
  name: id,
  visible: true,
  locked: false,
  opacity: 1,
  blend: 'source-over',
  asset: null,
});
const reorder = (layers: SharedLayer[], id: string, target: string) => {
  const changes = sharedLayerOrder(layers, id.repeat(32), target.repeat(32));
  return layers.map((item) => ({ ...item, ...changes.find((change) => change.id === item.id) })).sort(compareLayers);
};

describe('Shared layer numeric ordering', () => {
  it('moves to the target index while changing only the moved rank when a gap exists', () => {
    const layers = [layer('a', 0), layer('b', 1024), layer('c', 2048)];
    expect(sharedLayerOrder(layers, 'a'.repeat(32), 'b'.repeat(32))).toEqual([{ id: 'a'.repeat(32), order: 1536 }]);
    expect(reorder(layers, 'c', 'a').map((item) => item.name)).toEqual(['c', 'a', 'b']);
    expect(reorder(layers, 'a', 'c').map((item) => item.name)).toEqual(['b', 'c', 'a']);
  });

  it('normalizes ties, exhausted precision and end bounds without changing the v1 schema', () => {
    for (const ranks of [
      [0, 0, 0],
      [1, 1 + Number.EPSILON, 2],
      [Number.MAX_SAFE_INTEGER - 2, Number.MAX_SAFE_INTEGER - 1, Number.MAX_SAFE_INTEGER],
    ]) {
      const layers = ['a', 'b', 'c'].map((id, index) => layer(id, ranks[index]!));
      const next = reorder(layers, ranks[0] === 1 ? 'c' : 'a', ranks[0] === 1 ? 'b' : 'c');
      expect(next.every((item) => Number.isFinite(item.order) && Math.abs(item.order) <= Number.MAX_SAFE_INTEGER)).toBe(
        true,
      );
      expect(next.map((item) => item.name)).toEqual(ranks[0] === 1 ? ['a', 'c', 'b'] : ['b', 'c', 'a']);
    }
    const tied = [layer('a', 0), layer('b', 0), layer('c', 0)];
    expect(reorder(tied, 'a', 'b').map((item) => item.name)).toEqual(['b', 'a', 'c']);
  });

  it('rejects missing identities and skips no-op movement', () => {
    expect(sharedLayerOrder([layer('a', 0)], 'a'.repeat(32), 'a'.repeat(32))).toEqual([]);
    expect(() => sharedLayerOrder([layer('a', 0)], 'a'.repeat(32), 'b'.repeat(32))).toThrow();
  });
});
