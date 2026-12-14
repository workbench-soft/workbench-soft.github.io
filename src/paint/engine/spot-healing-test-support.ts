import { applyRetouchRasterDab } from './retouch-raster-dab.js';
import { applySpotHealingDab, spotHealingContext } from './spot-healing.js';
import { testRaster } from './smudge-test-fixture.js';

export const skin = [182, 140, 115, 255] as const;
export const blemish = [212, 50, 65, 255] as const;
export const dab = { x: 32.5, y: 16.5, size: 10, feather: 0.4, strength: 1 };
export const near = (x: number, y: number, cx = 32, cy = 16) => Math.hypot(x - cx, y - cy) <= 2;
export const flat = () => testRaster((x, y) => (near(x, y) ? blemish : skin));

export function apply(
  raster: ReturnType<typeof testRaster>,
  settings = dab,
  mask?: ReturnType<typeof testRaster>,
) {
  return applyRetouchRasterDab(
    raster,
    settings,
    spotHealingContext(settings.size),
    applySpotHealingDab,
    mask,
  );
}
