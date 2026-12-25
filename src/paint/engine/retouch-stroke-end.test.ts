import { describe, expect, it } from 'vitest';
import { createRetouchSession } from './retouch-session.js';
import { testRaster } from './smudge-test-fixture.js';

const gray = 100;
const linear = (byte: number) => ((byte / 255 + 0.055) / 1.055) ** 2.4;

/** Exposure change in EV at each column of the stroke's own row. */
function exposure(kind: 'dodge' | 'burn', from: number, to: number) {
  const raster = testRaster(() => [gray, gray, gray, 255]);
  const gesture = { kind, width: 16, feather: 0.5, strength: 0.5 };
  const session = createRetouchSession(gesture, { x: from, y: 16.5 }, raster);
  session.move({ x: to, y: 16.5 });
  session.finish();
  return Array.from({ length: 64 }, (_, x) => Math.abs(Math.log2(linear(raster.at(x, 16)[0]) / linear(gray))));
}

describe('Paint R05e even stroke end', () => {
  it.each(['dodge', 'burn'] as const)('does not make the end of a %s stroke stronger than its middle', (kind) => {
    for (const length of [32, 32.5, 33, 34, 35, 35.5]) {
      const ev = exposure(kind, 12.5, 12.5 + length);
      const middle = Math.max(...ev.slice(24, 33));
      const end = Math.max(...ev.slice(36));
      expect(end / middle, `${length} px`).toBeLessThan(1.05);
      expect(end / middle, `${length} px`).toBeGreaterThan(0.9);
    }
  });

  it('counts a last movement of three quarters of a step', () => {
    const [short, longer] = [32, 35].map((length) => exposure('burn', 12.5, 12.5 + length)[48]);
    expect(longer).toBeGreaterThan(short);
  });
});
