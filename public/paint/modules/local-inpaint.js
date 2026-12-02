import { repairTexture } from './texture-repair.js';
import { repairSmooth } from './inpaint-smooth.js';

// Multiscale harmonic inpainting in premultiplied RGBA. Coarse levels carry
// surrounding colors into large holes; fine levels relax the original boundaries.
export function localInpaint(w, h, rgba, coverage, texture = false, blend = 'auto') {
  const n = w * h;
  if (
    !Number.isInteger(w) ||
    !Number.isInteger(h) ||
    w < 1 ||
    h < 1 ||
    n > 1048576 ||
    rgba.length !== n * 4 ||
    coverage.length !== n * 4
  )
    throw new Error('Invalid repair region.');
  const known = new Uint8Array(n);
  const values = new Float32Array(n * 4);
  let count = 0;
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    if (coverage[i + 3]) continue;
    known[p] = 1;
    count++;
    const a = rgba[i + 3] / 255;
    for (let k = 0; k < 3; k++) values[i + k] = rgba[i + k] * a;
    values[i + 3] = rgba[i + 3];
  }
  if (!count) throw new Error('Keep some unselected surrounding pixels on this layer to repair from.');
  if (count === n) return new Uint8ClampedArray(rgba);
  if (texture) {
    const repair = repairTexture(w, h, rgba, coverage, known, values, blend);
    if (repair) return repair;
  }
  return repairSmooth(w, h, rgba, known, values);
}
