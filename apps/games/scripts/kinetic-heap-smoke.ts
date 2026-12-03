import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import { benchmarkScene } from '../src/shared/machine-benchmark-scenes.ts';
import { createRun, advanceRun } from '../src/shared/machine-run-lifecycle.ts';
import { drainImpact } from '../src/shared/machine-impacts.ts';
import { deltaFramePoses } from '../worker/machine-frame.ts';

const collect = globalThis.gc;
assert.ok(collect, 'Run with node --expose-gc');
const design = benchmarkScene(240, true);
const batchSize = 20;
const batches = 5;
const ticksPerRun = 30;
const allowance = 16 * 1024 * 1024;

function runBatch() {
  for (let cycle = 0; cycle < batchSize; cycle++) {
    const live = createRun(design);
    for (let tick = 1; tick <= ticksPerRun; tick++) {
      advanceRun(live, design, -1);
      if (tick % 4 === 0) {
        deltaFramePoses(live, tick / 4);
        drainImpact(live);
      }
    }
  }
}

async function retainedHeap() {
  // Yield before collecting so temporary stack references have been released.
  for (let i = 0; i < 3; i++) {
    await setImmediate();
    globalThis.gc!();
  }
  return process.memoryUsage().heapUsed;
}

// Warm the solver/JIT before measuring retained heap after 100 further runs.
runBatch();
const baseline = await retainedHeap();
const samples = [baseline];
for (let i = 0; i < batches; i++) {
  runBatch();
  samples.push(await retainedHeap());
}
const retainedGrowth = samples.at(-1)! - baseline;
console.info(
  'KINETIC_HEAP',
  JSON.stringify({
    parts: design.parts.length,
    cycles: batches * batchSize,
    ticksPerRun,
    heapBytes: samples,
    retainedGrowth,
    allowance,
  }),
);
assert.ok(retainedGrowth <= allowance, 'Excess retained heap after 100 runs: ' + retainedGrowth);
