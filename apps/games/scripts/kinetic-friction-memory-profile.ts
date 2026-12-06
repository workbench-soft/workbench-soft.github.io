import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import type { Blueprint } from '../src/shared/machine.ts';
import { part } from '../src/shared/machine-puzzle-builder.ts';
import { createRun, advanceRun } from '../src/shared/machine-run-lifecycle.ts';
import { physicsResourceUsage } from '../src/shared/machine-physics-resources.ts';

const collect = (globalThis as typeof globalThis & { gc?: () => void }).gc;
assert.ok(collect, 'Run this profile with node --expose-gc');
const design: Blueprint = { parts: [], links: [] };
for (let i = 0; i < 60; i++) {
  const x = (i % 8) * 900;
  const y = Math.floor(i / 8) * 700;
  const id = (role: string) => role + '-' + i;
  design.parts.push(
    part(id('drive'), 'pulleyTorqueHeavy', x + 120, y + 300),
    part(id('clutch'), i % 2 ? 'lightFrictionClutch' : 'heavyFrictionClutch', x + 350, y + 300),
    part(id('load'), 'pulleyGiant', x + 580, y + 300),
    part(id('clock'), 'clock', x + 350, y + 100),
  );
  design.links.push(
    { id: id('input'), from: id('drive'), to: id('clutch'), length: 230, type: 'belt' },
    { id: id('output'), from: id('clutch'), to: id('load'), length: 230, type: 'belt' },
    { id: id('wire'), from: id('clock'), to: id('clutch'), length: 200, type: 'wire' },
  );
}

const discarded: WeakRef<ReturnType<typeof createRun>>[] = [];
function exercise(cycles: number) {
  for (let cycle = 0; cycle < cycles; cycle++) {
    const live = createRun(design);
    for (let tick = 0; tick < 90; tick++) advanceRun(live, design, -1);
    assert.deepEqual(physicsResourceUsage(live), { schemaVersion: 1, parts: 240, bodies: 420, constraints: 300 });
    discarded.push(new WeakRef(live));
  }
}

async function sample() {
  await setImmediate();
  collect!();
  await setImmediate();
  collect!();
  return process.memoryUsage().heapUsed;
}

exercise(20);
const baseline = await sample();
const samples = [baseline];
for (let batch = 0; batch < 5; batch++) {
  exercise(20);
  samples.push(await sample());
}
const retainedBytes = Math.max(0, samples.at(-1)! - baseline);
const maxRetainedBytes = 16 * 1024 * 1024;
const collectedRuns = discarded.filter((run) => !run.deref()).length;
console.info(
  'KINETIC_FRICTION_MEMORY_PROFILE',
  JSON.stringify({
    parts: 240,
    couplings: 120,
    cycles: 100,
    ticksPerCycle: 90,
    samples,
    retainedBytes,
    maxRetainedBytes,
    collectedRuns,
  }),
);
assert.equal(collectedRuns, discarded.length, 'Discarded run arrays must be collectible');
assert.ok(retainedBytes <= maxRetainedBytes, 'Friction worlds retained more than 16 MiB after 100 reset cycles');
