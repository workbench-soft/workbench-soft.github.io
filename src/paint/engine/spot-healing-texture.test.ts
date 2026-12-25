import { describe, expect, it } from 'vitest';
import { applySpotHealingDab } from './spot-healing.js';

const side = 281;
const center = 140;
type Shade = (x: number, y: number) => number;

// Repeatable noise of up to 24 levels each way, about as strong as pores in a large portrait.
const pores: Shade = (x, y) => ((Math.imul(x * 374761393 + y * 668265263, 1274126177) >>> 16) % 25) - 12;
function skin(extra: Shade = () => 0) {
  const data = new Uint8ClampedArray(side * side * 4);
  for (let p = 0; p < side * side; p++) {
    const shade = extra(p % side, Math.floor(p / side));
    data.set([190 + shade, 140 + shade, 115 + shade, 255], p * 4);
  }
  return { width: side, height: side, data };
}
function heal(patch: ReturnType<typeof skin>, size: number) {
  applySpotHealingDab(patch, { x: center + 0.5, y: center + 0.5, size, feather: 0.5, strength: 1 });
  return patch;
}
const at = (patch: ReturnType<typeof skin>, x: number, y: number) => patch.data[(y * side + x) * 4 + 1];
function fill(patch: ReturnType<typeof skin>, radius: number) {
  let sum = 0;
  let rough = 0;
  let darkest = 255;
  let count = 0;
  for (let y = center - radius; y <= center + radius; y++) {
    for (let x = center - radius; x <= center + radius; x++) {
      const value = at(patch, x, y);
      sum += value;
      rough += Math.abs(value - at(patch, x + 1, y));
      darkest = Math.min(darkest, value);
      count++;
    }
  }
  return { mean: sum / count, rough: rough / count, darkest };
}
const spot: Shade = (x, y) => (Math.hypot(x - center, y - center) <= 5 ? -70 : 0);

describe('Paint R03b skin texture', () => {
  it.each([16, 24, 47, 48, 60])('removes the mark and keeps the pores with a %i px brush', (size) => {
    const clean = fill(skin(pores), 4);
    const healed = fill(
      heal(
        skin((x, y) => pores(x, y) + spot(x, y)),
        size,
      ),
      4,
    );
    expect(Math.abs(healed.mean - 140)).toBeLessThan(6);
    expect(healed.rough / clean.rough).toBeGreaterThan(0.5);
    expect(healed.rough / clean.rough).toBeLessThan(1.6);
  });

  it('keeps a smooth gradient smooth', () => {
    const slope: Shade = (x) => x / 4;
    const healed = heal(
      skin((x, y) => slope(x, y) + spot(x, y)),
      24,
    );
    expect(fill(healed, 4).rough).toBeLessThan(1);
  });

  it('does not copy a dark lash into the fill', () => {
    const lashes: Shade = (x, y) => (y < 110 && x % 6 < 2 ? -90 : 0);
    const healed = heal(
      skin((x, y) => pores(x, y) + lashes(x, y) + spot(x, y)),
      24,
    );
    expect(fill(healed, 8).darkest).toBeGreaterThan(105);
  });
});
