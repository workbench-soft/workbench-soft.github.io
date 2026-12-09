import { describe, expect, it } from 'vitest';
import { ramp, renderAuto } from './color-correction-reference-fixtures';

function warmWithHighlight(highlight: readonly number[]) {
  const source = new Uint8ClampedArray(257 * 4);
  source.set(ramp(78, 158, [7, 0, -7]));
  source.set(highlight, 256 * 4);
  return source;
}

describe('Paint P25 channel-aware Auto white-balance headroom', () => {
  it('does not clip a rare bright channel which would otherwise receive positive gain', () => {
    const source = warmWithHighlight([180, 180, 254, 255]);
    const original = source.slice();
    const { proposed, pixels } = renderAuto(source);
    expect(proposed.values.temperature).toBe(0);
    expect(pixels[256 * 4 + 2]).toBe(254);
    expect(source).toEqual(original);
  });

  it('does not block a safe correction merely because a different channel is near white', () => {
    const source = warmWithHighlight([254, 180, 180, 255]);
    const { proposed, pixels } = renderAuto(source);
    expect(proposed.values.temperature).toBeLessThan(-14);
    expect(pixels[256 * 4]).toBeLessThan(254);
    for (let i = 0; i < pixels.length; i += 4) {
      for (let c = 0; c < 3; c++) expect(pixels[i + c]).toBeLessThan(255);
      expect(pixels[i + 3]).toBe(source[i + 3]);
    }
  });

  it('ignores excluded or transparent highlights and preserves their exact pixels', () => {
    const source = warmWithHighlight([180, 180, 254, 255]);
    const mask = new Uint8Array(257).fill(255);
    mask[256] = 0;
    const selected = renderAuto(source, mask);
    expect(selected.proposed.values.temperature).toBeLessThan(-14);
    expect(selected.pixels.slice(1024)).toEqual(source.slice(1024));
    source[1027] = 0;
    const transparent = renderAuto(source);
    expect(transparent.proposed).toEqual(selected.proposed);
    expect(transparent.pixels.slice(1024)).toEqual(source.slice(1024));
  });
});
