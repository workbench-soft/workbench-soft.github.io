import type { Body } from '../machine.ts';

const byRun = new WeakMap<Body[], Set<string>>();

/** IDs of registers that sampled HIGH for the next tick. */
export function spatialRegisterSamples(items: Body[]) {
  let samples = byRun.get(items);
  if (!samples) {
    samples = new Set();
    byRun.set(items, samples);
  }
  return samples;
}
