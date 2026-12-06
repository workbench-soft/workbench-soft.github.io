import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import { benchmarkScene } from '../src/shared/machine-benchmark-scenes.ts';
import { createRun, advanceRun } from '../src/shared/machine-run-lifecycle.ts';
import { deltaFramePoses } from '../worker/machine-frame.ts';
import { drainImpact } from '../src/shared/machine-impacts.ts';

const gc = (globalThis as typeof globalThis & { gc?: () => void }).gc;
assert.ok(gc, 'Run this profile with node --expose-gc');
const collect = gc;
const design = benchmarkScene(240, true);
const cyclesPerBatch = 20;
const maxRetainedBytes = 16 * 1024 * 1024;

function exercise(cycles: number) {
  for (let cycle = 0; cycle < cycles; cycle++) {
    const live = createRun(design);
    for (let tick = 1; tick <= 30; tick++) {
      advanceRun(live, design, -1);
      if (tick % 4 === 0) {
        deltaFramePoses(live, tick / 4);
        drainImpact(live);
      }
    }
  }
}

async function sample() {
  // Let temporary stack references disappear before collecting unreachable worlds.
  await setImmediate();
  collect();
  await setImmediate();
  collect();
  return process.memoryUsage().heapUsed;
}

exercise(20);
const baseline = await sample();
const samples = [baseline];
for (let batch = 0; batch < 5; batch++) {
  exercise(cyclesPerBatch);
  samples.push(await sample());
}
const retainedBytes = Math.max(0, samples.at(-1)! - baseline);
console.info(
  'KINETIC_MEMORY_PROFILE',
  JSON.stringify({ parts: 240, cycles: 100, ticksPerCycle: 30, baseline, samples, retainedBytes, maxRetainedBytes }),
);
assert.ok(retainedBytes <= maxRetainedBytes, 'Retained heap exceeded 16 MiB after 100 reset cycles');
