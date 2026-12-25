import assert from 'node:assert/strict';
import test from 'node:test';
import { checkSoakMemory } from './paint-browser-soak-memory-budget.mjs';

const sample = (megabytes, nodes = 1400) => ({
  memory: {
    pssBytes: megabytes * 1e6,
    heap: { usedSize: 5e6 },
    dom: { nodes, jsEventListeners: 2000 },
  },
});
const steady = () => [sample(200), sample(201), sample(202)];
const report = () => ({
  batches: steady(),
  export: { attempts: steady() },
  transforms: { batches: steady() },
  affine: { batches: steady() },
  repair: { cancelled: steady() },
  repairCorpus: { cases: steady() },
  liquify: { batches: steady() },
  smudge: { batches: steady() },
  spotHealing: { batches: steady() },
  retouchTools: { results: steady() },
});

test('steady memory passes', () => {
  assert.deepEqual(checkSoakMemory(report()).misses, []);
});

test('one lost 8 MP raster per step fails', () => {
  const leaking = report();
  leaking.batches = Array.from({ length: 6 }, (_, index) => sample(600 + index * 32));
  assert.deepEqual(checkSoakMemory(leaking).misses, ['strokes growth 160.0 over 100']);
});

test('a high total and lost page elements fail', () => {
  const heavy = report();
  heavy.smudge.batches = [sample(301), sample(301)];
  heavy.liquify.batches = [sample(200), sample(200, 1500)];
  assert.deepEqual(checkSoakMemory(heavy).misses, ['liquify nodeGrowth 100.0 over 40', 'smudge memory 301.0 over 300']);
});

test('a missing sample is an error', () => {
  const missing = report();
  missing.batches[1].memory.pssBytes = null;
  assert.throws(() => checkSoakMemory(missing), /strokes has process memory/);
});
