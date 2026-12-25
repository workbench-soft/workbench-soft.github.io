import assert from 'node:assert/strict';

const MB = 1e6;
// Highest value of 60 green main runs on ubuntu-24.04 plus 15%, rounded up to 10 MB.
// Later workloads have fewer runs. docs/paint-editor-endurance.md lists each sample size.
const budgets = {
  strokes: { memory: 850, growth: 100, samples: (r) => r.batches.map((batch) => batch.memory) },
  exports: { memory: 960, growth: 100, samples: (r) => r.export.attempts.map((attempt) => attempt.memory) },
  transforms: { memory: 960, growth: 100, samples: (r) => r.transforms.batches.map((batch) => batch.memory) },
  affine: { memory: 960, growth: 100, samples: (r) => r.affine.batches.map((batch) => batch.memory) },
  repair: { memory: 880, growth: 100, samples: (r) => r.repair.cancelled.map((item) => item.memory) },
  repairCorpus: { memory: 270, growth: 20, samples: (r) => r.repairCorpus.cases.map((item) => item.memory) },
  liquify: { memory: 390, growth: 20, samples: (r) => r.liquify.batches.map((batch) => batch.memory) },
  smudge: { memory: 300, growth: 20, samples: (r) => r.smudge.batches.map((batch) => batch.memory) },
  spotHealing: { memory: 1050, growth: 200, samples: (r) => r.spotHealing.batches.map((batch) => batch.memory) },
  retouchTools: { memory: 1060, growth: 200, samples: (r) => r.retouchTools.results.map((item) => item.memory) },
};
const heapBudget = 8;
const heapGrowthBudget = 1;
const nodeGrowthBudget = 40;
const listenerGrowthBudget = 30;

function measure(samples) {
  const first = samples[0];
  const last = samples.at(-1);
  const highest = (read) => Math.max(...samples.map(read));
  return {
    samples: samples.length,
    memory: highest((sample) => sample.pssBytes) / MB,
    growth: (last.pssBytes - first.pssBytes) / MB,
    heap: highest((sample) => sample.heap.usedSize) / MB,
    heapGrowth: (last.heap.usedSize - first.heap.usedSize) / MB,
    nodeGrowth: last.dom.nodes - first.dom.nodes,
    listenerGrowth: last.dom.jsEventListeners - first.dom.jsEventListeners,
  };
}

export function checkSoakMemory(report) {
  const misses = [];
  const results = {};
  for (const [name, budget] of Object.entries(budgets)) {
    const samples = budget.samples(report);
    assert.ok(samples.length > 1, name + ' has memory samples');
    assert.ok(
      samples.every((sample) => Number.isFinite(sample.pssBytes)),
      name + ' has process memory for each sample',
    );
    const result = measure(samples);
    results[name] = result;
    const limits = {
      memory: budget.memory,
      growth: budget.growth,
      heap: heapBudget,
      heapGrowth: heapGrowthBudget,
      nodeGrowth: nodeGrowthBudget,
      listenerGrowth: listenerGrowthBudget,
    };
    for (const [key, limit] of Object.entries(limits))
      if (result[key] > limit) misses.push(name + ' ' + key + ' ' + result[key].toFixed(1) + ' over ' + limit);
  }
  return { results, misses };
}
