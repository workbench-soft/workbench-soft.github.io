import assert from 'node:assert/strict';

export function assertCancelledExportResults(result) {
  assert.deepEqual(result.statuses, [...Array(9).fill('cancelled'), 'saved']);
  assert.equal(result.encoderCalls, 2);
  assert.equal(result.peakPending, 1);
  assert.equal(result.peakBytes, 64_000_000);
  assert.equal(result.remainingBytes, 0);
  assert.deepEqual(result.filenames, ['latest.png']);
  assert.equal(result.messages, 1);
  assert.equal(result.busy, false);
  assert.deepEqual(result.dimensions, [4000, 2000]);
  assert.deepEqual(result.pixel, [0, 255, 0, 255]);
  assert.deepEqual(result.sourcePixel, [0, 0, 255, 255]);
  return result;
}
