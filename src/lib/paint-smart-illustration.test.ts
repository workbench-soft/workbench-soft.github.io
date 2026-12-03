import { describe, expect, it } from 'vitest';
import { fastObjectMask } from '../../public/paint/modules/smart-fast-selection.js';
import { illustrationBand } from '../../public/paint/modules/smart-illustration.js';
import { extendIllustration } from '../../public/paint/modules/smart-illustration-ink.js';

function artwork() {
  const w = 200;
  const h = 260;
  const rgba = new Uint8ClampedArray(w * h * 4);
  const bg = [24, 32, 42, 255];
  const ink = [200, 165, 115, 255];
  for (let i = 0; i < w * h; i++) rgba.set(bg, i * 4);
  const rect = (x: number, y: number, width: number, height: number, color = ink) => {
    for (let yy = y; yy < y + height; yy++) {
      for (let xx = x; xx < x + width; xx++) rgba.set(color, (yy * w + xx) * 4);
    }
  };
  // Header, tall multi-part illustration with a faint internal detail, and a caption.
  rect(60, 10, 80, 4);
  rect(60, 35, 4, 130);
  rect(135, 40, 4, 125);
  rect(80, 55, 35, 4);
  rect(86, 90, 24, 3, [59, 59, 57, 255]);
  rect(80, 128, 40, 4);
  rect(45, 195, 4, 28);
  rect(55, 195, 4, 28);
  rect(70, 195, 4, 28);
  rect(85, 195, 4, 28);
  return { rgba, w, h, at: (x: number, y: number) => y * w + x };
}

describe('Smart selection of complete illustrations', () => {
  it('includes disconnected strokes and faint details but excludes captions and background', () => {
    const { rgba, w, h, at } = artwork();
    const mask = fastObjectMask(rgba, w, h, 61, 80)!;
    expect(mask[at(61, 80)]).toBe(255);
    expect(mask[at(136, 80)]).toBe(255);
    expect(mask[at(95, 56)]).toBe(255);
    expect(mask[at(95, 91)]).toBe(255);
    expect(mask[at(95, 129)]).toBe(255);
    expect(mask[at(100, 75)]).toBe(0);
    expect(mask[at(80, 11)]).toBe(0);
    expect(mask[at(46, 205)]).toBe(0);
  });

  it('keeps existing horizontal word grouping separate from the artwork', () => {
    const { rgba, w, h, at } = artwork();
    const mask = fastObjectMask(rgba, w, h, 46, 205)!;
    expect(mask[at(46, 205)]).toBe(255);
    expect(mask[at(56, 205)]).toBe(255);
    expect(mask[at(86, 205)]).toBe(255);
    expect(mask[at(61, 80)]).toBe(0);
    expect(mask[at(95, 91)]).toBe(0);
  });
});

describe('Illustration isolation', () => {
  it('uses the closest component rather than the first grouped island', () => {
    const part = (id: number, left: number, top: number, near: number) => ({
      id,
      left,
      right: left + 29,
      top,
      bottom: top + 79,
      area: 120,
      near,
    });
    const parts = [part(1, 10, 20, 900), part(2, 100, 20, 0)];
    const band = illustrationBand(parts, new Set([1, 2]), 8, 200, 200);
    expect(band?.parts.map((p: { id: number }) => p.id)).toEqual([2]);
  });

  it('rejects neutral texture and keeps the matching faint ink', () => {
    const rgba = Uint8ClampedArray.from([44, 52, 62, 255, 59, 59, 57, 255, 24, 32, 42, 255]);
    const bits = new Uint8Array(3);
    extendIllustration(
      bits,
      rgba,
      3,
      1,
      { left: 0, right: 2, top: 0, bottom: 0 },
      {
        ink: [200, 165, 115, 255],
        bg: [24, 32, 42, 255],
        radius: 6,
      },
    );
    expect([...bits]).toEqual([0, 255, 0]);
  });
});
