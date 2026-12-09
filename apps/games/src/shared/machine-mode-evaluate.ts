import type { Blueprint, Body } from './machine.ts';
import { advanceRun, createRun } from './machine-run-lifecycle.ts';
import { MAX_RUN_TICKS } from './machine-checkpoint.ts';
import { usedParts } from './machine-levels.ts';

export type EvaluationJob = {
  readonly design: Blueprint;
  readonly level: number;
  readonly maxTicks: number;
  live?: Body[];
  tick: number;
};
export type EvaluationResult = { won: boolean; ticks: number; parts: number };

export function evaluationJob(design: Blueprint, level: number, maxTicks = MAX_RUN_TICKS): EvaluationJob {
  return { design: structuredClone(design), level, maxTicks, tick: 0 };
}

// Advance one bounded chunk of a fresh deterministic world. The same
// blueprint and mission always give the same result; no client data counts.
export function evaluateChunk(job: EvaluationJob, ticks: number): EvaluationResult | undefined {
  job.live ??= createRun(job.design);
  const end = Math.min(job.maxTicks, job.tick + ticks);
  while (job.tick < end) {
    job.tick++;
    if (advanceRun(job.live, job.design, job.level))
      return { won: true, ticks: job.tick, parts: usedParts(job.design.parts) };
  }
  if (job.tick >= job.maxTicks) return { won: false, ticks: job.tick, parts: usedParts(job.design.parts) };
}

export function evaluateWorld(design: Blueprint, level: number, maxTicks = MAX_RUN_TICKS): EvaluationResult {
  const job = evaluationJob(design, level, maxTicks);
  for (;;) {
    const result = evaluateChunk(job, 240);
    if (result) return result;
  }
}
