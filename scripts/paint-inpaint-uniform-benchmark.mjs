import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { cpus } from 'node:os';
import { fillHarmonic } from '../public/paint/modules/inpaint-harmonic.js';
import { localInpaint } from '../public/paint/modules/inpaint.js';

// Historical smooth solver path, retained only as the benchmark reference.
function harmonicReference(w, h, rgba, coverage) {
  const n = w * h;
  const known = new Uint8Array(n);
  const values = new Float32Array(n * 4);
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    if (coverage[i + 3]) continue;
    known[p] = 1;
    const a = rgba[i + 3] / 255;
    for (let k = 0; k < 3; k++) values[i + k] = rgba[i + k] * a;
    values[i + 3] = rgba[i + 3];
  }
  fillHarmonic(w, h, known, values);
  const result = new Uint8ClampedArray(rgba);
  for (let p = 0; p < n; p++) {
    if (known[p]) continue;
    const i = p * 4;
    const a = values[i + 3];
    for (let k = 0; k < 3; k++) result[i + k] = a > 0 ? (values[i + k] * 255) / a : 0;
    result[i + 3] = a;
  }
  return result;
}

const w = 1024;
const h = 1024;
const pixels = new Uint8ClampedArray(w * h * 4);
const mask = new Uint8ClampedArray(pixels.length);
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const hole = x >= 112 && x < 912 && y >= 112 && y < 912;
    pixels.set(hole ? [250, 10, 10, 255] : [20, 70, 160, 255], i);
    if (hole) mask[i + 3] = 255;
  }
const measure = (fn) => {
  const start = performance.now();
  const result = fn(w, h, pixels, mask);
  return { ms: performance.now() - start, result };
};
assert.deepEqual(localInpaint(w, h, pixels, mask), harmonicReference(w, h, pixels, mask));
const before = [];
const after = [];
for (let i = 0; i < 5; i++) {
  const old = measure(harmonicReference);
  const next = measure(localInpaint);
  assert.deepEqual(next.result, old.result);
  before.push(old.ms);
  after.push(next.ms);
}
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
console.log(
  JSON.stringify(
    {
      node: process.version,
      cpu: cpus()[0]?.model,
      dimensions: [w, h],
      selectedPixels: 640000,
      beforeMs: before,
      afterMs: after,
      medianBeforeMs: median(before),
      medianAfterMs: median(after),
      avoidedInitialSolverBytes: w * h * 17,
      exact: true,
    },
    null,
    2,
  ),
);
