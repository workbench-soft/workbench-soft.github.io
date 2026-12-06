import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { benchmarkPixels, nearest4x } from './paint-upscale-benchmark-fixture.mjs';

const rounded = (value) => Number(value.toFixed(3));
export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

async function sample(upscaleTiles, input, options) {
  const rgba = input.slice();
  global.gc?.();
  const buffers = new WeakSet();
  const allocation = { count: 0, cumulativeBytes: 0, maxInputBytes: 0, maxPredictionBytes: 0, maxWorkingSetBytes: 0 };
  let tiles = 0;
  let disposed = 0;
  const start = performance.now();
  const result = await upscaleTiles(
    rgba,
    options.width,
    options.height,
    options.scale,
    options.tile,
    options.pad,
    async (values, width, height) => {
      if (!buffers.has(values.buffer)) {
        buffers.add(values.buffer);
        allocation.count++;
        allocation.cumulativeBytes += values.buffer.byteLength;
      }
      const prediction = nearest4x(values, width, height);
      prediction.dispose = () => disposed++;
      allocation.maxInputBytes = Math.max(allocation.maxInputBytes, values.buffer.byteLength);
      allocation.maxPredictionBytes = Math.max(allocation.maxPredictionBytes, prediction.data.byteLength);
      allocation.maxWorkingSetBytes = Math.max(
        allocation.maxWorkingSetBytes,
        values.buffer.byteLength + prediction.data.byteLength,
      );
      return prediction;
    },
    (done) => {
      tiles = done;
    },
  );
  const durationMs = performance.now() - start;
  assert.equal(disposed, tiles, 'every returned prediction must be disposed');
  return {
    durationMs: rounded(durationMs),
    sha256: sha256(result.pixels),
    outputBytes: result.pixels.byteLength,
    tiles,
    allocation,
  };
}

function summarize(samples) {
  const sorted = samples.map(({ durationMs }) => durationMs).sort((a, b) => a - b);
  for (const item of samples) {
    assert.equal(item.sha256, samples[0].sha256, 'repeated output must be exact');
    assert.deepEqual(item.allocation, samples[0].allocation, 'allocation counts must be deterministic');
  }
  return {
    medianMs: rounded((sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2),
    samplesMs: samples.map(({ durationMs }) => durationMs),
    ...samples[0],
    durationMs: undefined,
  };
}

export async function benchmarkCase(baseline, candidate, options, count) {
  const input = benchmarkPixels(options);
  const samples = { baseline: [], candidate: [] };
  for (let warmup = 0; warmup < 2; warmup++) {
    await sample(baseline, input, options);
    await sample(candidate, input, options);
  }
  for (let index = 0; index < count; index++) {
    const order = index % 2 ? ['candidate', 'baseline'] : ['baseline', 'candidate'];
    for (const name of order)
      samples[name].push(await sample(name === 'baseline' ? baseline : candidate, input, options));
    console.log(options.name + ': completed sample ' + (index + 1) + ' / ' + count);
  }
  const before = summarize(samples.baseline);
  const after = summarize(samples.candidate);
  assert.equal(after.sha256, before.sha256, 'candidate pixels must exactly match baseline');
  return {
    ...options,
    baseline: before,
    candidate: after,
    pixelParity: true,
    medianChangePercent: rounded((after.medianMs / before.medianMs - 1) * 100),
    inputAllocationBytesReductionPercent: rounded(
      (1 - after.allocation.cumulativeBytes / before.allocation.cumulativeBytes) * 100,
    ),
  };
}
