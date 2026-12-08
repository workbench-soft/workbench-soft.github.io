import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { cpus } from 'node:os';
import { samePixels } from '../public/paint/modules/pixel-blending.js';

// Historical exact equality, retained only as the benchmark reference.
const previous = (a, b) => a.length === b.length && a.every((value, i) => value === b[i]);
const a = new Uint8ClampedArray(4000 * 2000 * 4);
for (let i = 0; i < a.length; i++) a[i] = (i * 73 + 17) & 255;
const b = a.slice();
const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

function measure(compare) {
  const start = performance.now();
  // Two comparisons before review and two before Apply.
  for (let i = 0; i < 4; i++) assert.equal(compare(a, b), true);
  return performance.now() - start;
}

assert.equal(previous(a, b), true);
assert.equal(samePixels(a, b), true);
b[b.length - 1] ^= 1;
assert.equal(previous(a, b), false);
assert.equal(samePixels(a, b), false);
b[b.length - 1] ^= 1;
const beforeMs = [];
const afterMs = [];
for (let i = 0; i < 5; i++) {
  beforeMs.push(measure(previous));
  afterMs.push(measure(samePixels));
}
console.log(
  JSON.stringify(
    {
      node: process.version,
      cpu: cpus()[0]?.model,
      bytesPerView: a.byteLength,
      comparisonsPerBatch: 4,
      beforeMs,
      afterMs,
      medianBeforeMs: median(beforeMs),
      medianAfterMs: median(afterMs),
    },
    null,
    2,
  ),
);
