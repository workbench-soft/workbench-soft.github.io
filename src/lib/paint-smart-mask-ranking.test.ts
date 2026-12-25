import { describe, expect, it } from 'vitest';
import { bestObjectMask } from '../../public/paint/modules/smart-mask-ranking.js';

describe('smart object mask ranking', () => {
  const mask = (indices: number[]) => Uint8Array.from({ length: 16 }, (_, i) => Number(indices.includes(i)));
  const part = mask([5, 6]);
  const whole = mask([1, 2, 5, 6, 9, 10]);
  const other = mask([0, 3, 5, 7, 11, 15]);
  const rank = (candidate: Uint8Array, score: number) =>
    bestObjectMask([...part, ...candidate], [0.91, score], 4, 4, 1, 1);
  const expected = (m: Uint8Array) => Uint8Array.from(m, (v) => v * 255);

  it('prefers a containing object unless the model is much less sure of it', () => {
    expect(rank(whole, 0.89)).toEqual(expected(whole));
    expect(rank(whole, 0.75)).toEqual(expected(whole));
  });

  it('preserves the most confident mask when confidence differs materially', () => {
    expect(rank(whole, 0.7)).toEqual(expected(part));
  });

  it('does not prefer unrelated larger masks or the entire frame', () => {
    expect(rank(other, 0.9)).toEqual(expected(part));
    expect(rank(new Uint8Array(16).fill(1), 0.9)).toEqual(expected(part));
  });
});
