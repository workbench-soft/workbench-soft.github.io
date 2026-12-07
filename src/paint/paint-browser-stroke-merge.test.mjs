import { describe, expect, it } from 'vitest';
import { expectedStrokeMerge, rasterDigest } from '../../scripts/paint-browser-stroke-merge.mjs';

const raster = (pixels) => ({ width: 3, height: 1, pixels: Buffer.from(pixels) });
const baseline = () => raster([10, 20, 30, 255, 40, 50, 60, 255, 70, 80, 90, 255]);

describe('Paint independent concurrent-stroke raster oracle', () => {
  it('predicts both disjoint edits, including alpha, independently of the reconnect order', () => {
    const before = baseline();
    const offline = baseline();
    const online = baseline();
    offline.pixels.set([1, 2, 3, 128], 0);
    online.pixels.set([11, 22, 33, 254], 8);
    const expected = raster([1, 2, 3, 128, 40, 50, 60, 255, 11, 22, 33, 254]);
    const result = expectedStrokeMerge(before, offline, online);
    expect(result).toBe(rasterDigest(expected));
    expect(expectedStrokeMerge(before, online, offline)).toBe(result);
    expect(result).not.toBe(rasterDigest(online));
    expect(result).not.toBe(rasterDigest(offline));
    expect(before).toEqual(baseline());
  });

  it('rejects overlapping or missing edits instead of accepting a shared stale image', () => {
    const before = baseline();
    const offline = baseline();
    const online = baseline();
    offline.pixels[0] = 100;
    online.pixels[3] = 100;
    expect(() => expectedStrokeMerge(before, offline, online)).toThrow('must not overlap');
    expect(() => expectedStrokeMerge(before, before, online)).toThrow('Offline stroke must change pixels');
    expect(() => expectedStrokeMerge(before, offline, before)).toThrow('Online stroke must change pixels');
  });

  it('rejects geometry changes and truncated snapshots', () => {
    const before = baseline();
    expect(() => expectedStrokeMerge(before, { ...before, width: 1 }, before)).toThrow('width is unchanged');
    expect(() => expectedStrokeMerge(before, before, { ...before, height: 2 })).toThrow('height is unchanged');
    expect(() => expectedStrokeMerge(before, before, { ...before, pixels: Buffer.alloc(4) })).toThrow('Complete RGBA');
  });
});
