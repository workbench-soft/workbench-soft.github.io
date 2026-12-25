import assert from 'node:assert/strict';
import { readPngRgba } from './paint-browser-correction-png-oracle.mjs';

export function assertBlendResults(results) {
  assert.equal(results.length, 16);
  for (const {
    blend,
    supported,
    partialError,
    referenceError,
    repeatedError,
    outsideError,
    original,
    png,
  } of results) {
    assert.ok(supported, blend + ': browser supports composite operation');
    assert.equal(repeatedError, 0, blend + ': repeated preview is bit-identical');
    assert.equal(outsideError, 0, blend + ': pixels outside dirty region are untouched');
    assert.equal(partialError, 0, blend + ': dirty and full redraws are identical');
    assert.equal(referenceError, 0, blend + ': matches direct canvas composition');
    assert.deepEqual(readPngRgba(Buffer.from(png)), original, blend + ': transparent PNG holds the exact pixels');
  }
  console.log('All 16 blend modes: dirty/full/reference composition and transparent PNG parity');
}
