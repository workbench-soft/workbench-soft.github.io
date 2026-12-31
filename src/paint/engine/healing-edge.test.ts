import { expect, it } from 'vitest';
import { applyHealingBrushDab } from './healing-brush.js';
import { testRaster } from './smudge-test-fixture.js';

const dab = { x: 32.5, y: 16.5, size: 16, feather: 0.5, strength: 1 };
const patch = (raster: ReturnType<typeof testRaster>) => ({ ...raster.canvas, data: raster.data });

it.each([20, 240])('keeps an adjacent edge at level %i out of the healing tone', (edge) => {
  const target = testRaster((x, y) => {
    if (x >= 41) return [edge, edge, edge, 255];
    return x === 32 && y === 16 ? [90, 70, 55, 255] : [165, 125, 105, 255];
  });
  const donor = testRaster((_, y) => {
    const value = y % 2 ? 104 : 96;
    return [value, value, value, 255];
  });
  applyHealingBrushDab(patch(target), patch(donor), dab);
  expect(target.at(41, 16)).toEqual([edge, edge, edge, 255]);
  expect(Math.abs(target.at(32, 16)[0] - 161)).toBeLessThan(2);
  expect(Math.abs(target.at(36, 16)[1] - 121)).toBeLessThan(2);
  expect(target.at(32, 17)[2] - target.at(32, 16)[2]).toBe(8);
});
