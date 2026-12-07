// Generated from src/paint/engine/inpaint.ts. Do not edit directly.
import { textureRepair } from './inpaint-donor.js';
import { fillHarmonic } from './inpaint-harmonic.js';
import { uniformRepair } from './inpaint-uniform.js';
import { solveInpaint } from './inpaint-solve.js';

const smooth = { uniformRepair, fillHarmonic };
const textured = { ...smooth, textureRepair };

export function localInpaint(w, h, rgba, coverage, texture = false, blend = 'auto') {
  return solveInpaint(w, h, rgba, coverage, texture ? textured : smooth, blend);
}
