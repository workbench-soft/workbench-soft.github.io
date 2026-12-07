import { textureRepair } from './inpaint-donor.js';
import { fillHarmonic } from './inpaint-harmonic.js';
import { uniformRepair } from './inpaint-uniform.js';
import { solveInpaint } from './inpaint-solve.js';

const smooth = { uniformRepair, fillHarmonic };
const textured = { ...smooth, textureRepair };

export function localInpaint(
  w: number,
  h: number,
  rgba: Uint8ClampedArray,
  coverage: Uint8ClampedArray,
  texture = false,
  blend = 'auto',
) {
  return solveInpaint(w, h, rgba, coverage, texture ? textured : smooth, blend);
}
