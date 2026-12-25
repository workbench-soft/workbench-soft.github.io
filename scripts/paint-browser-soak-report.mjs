import assert from 'node:assert/strict';
import { cpus, platform, release, totalmem } from 'node:os';
import { checkSoakMemory } from './paint-browser-soak-memory-budget.mjs';

export function createSoakReport() {
  return {
    revision: process.env.GITHUB_SHA || null,
    environment: {
      cpu: cpus()[0]?.model,
      logicalCpus: cpus().length,
      memory: totalmem(),
      platform: platform(),
      kernel: release(),
    },
    batches: [],
    errors: [],
    passed: false,
  };
}

// The budgets come from GitHub's Linux runners, so another machine has no limit to compare with.
export function enforceSoakMemory(report) {
  if (process.env.GITHUB_ACTIONS !== 'true' || platform() !== 'linux') {
    console.log('Memory budgets skipped: they were measured on the GitHub ubuntu-24.04 runner only');
    return;
  }
  const { results, misses } = checkSoakMemory(report);
  report.memoryBudget = { results, misses };
  console.log(JSON.stringify({ memoryBudget: report.memoryBudget }));
  assert.deepEqual(misses, [], 'memory stays within the measured budgets');
}
