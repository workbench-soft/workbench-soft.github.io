import { bodies } from './machine.ts';
import { step } from './machine-physics.ts';
import { drainImpact } from './machine-impacts.ts';
import { benchmarkScene } from './machine-benchmark-scenes.ts';

export const BENCHMARK_WARMUP = 60;
export const BENCHMARK_SAMPLES = 240;

const percentile = (sorted: readonly number[], p: number) =>
  Number(sorted[Math.ceil(p * sorted.length) - 1]!.toFixed(3));

export function measurePhysics(count: number, complex: boolean) {
  const design = benchmarkScene(count, complex);
  const live = bodies(design);
  const start = performance.now();
  step(live, design.links);
  const coldMs = performance.now() - start;
  for (let i = 0; i < BENCHMARK_WARMUP; i++) {
    step(live, design.links);
    drainImpact(live);
  }
  const samples: number[] = [];
  for (let i = 0; i < BENCHMARK_SAMPLES; i++) {
    const begin = performance.now();
    step(live, design.links);
    samples.push(performance.now() - begin);
    drainImpact(live);
  }
  samples.sort((a, b) => a - b);
  return {
    live,
    report: {
      fixture: complex ? 'mixed-v1' : 'gravity-v1',
      parts: count,
      links: design.links.length,
      samples: BENCHMARK_SAMPLES,
      warmup: BENCHMARK_WARMUP,
      coldMs: Number(coldMs.toFixed(3)),
      p50Ms: percentile(samples, 0.5),
      p95Ms: percentile(samples, 0.95),
      maxMs: percentile(samples, 1),
    },
  };
}

// A fixed floating-point workload; its median time scales physics p95 into a
// ratio that is comparable between runners of different speed.
export function calibrationMs(rounds = 7) {
  const times: number[] = [];
  let sink = 0;
  for (let round = 0; round < rounds; round++) {
    const begin = performance.now();
    for (let i = 1; i < 400_000; i++) sink += Math.sin(i) * Math.sqrt(i) + (i % 7);
    times.push(performance.now() - begin);
  }
  if (!Number.isFinite(sink)) throw new RangeError('calibration overflowed');
  times.sort((a, b) => a - b);
  return Math.max(0.001, times[Math.floor(times.length / 2)]!);
}

// Noise only adds time, so the best of several calibrated runs is the stable
// estimate; a regression must survive every repeat to fail the gate.
export function physicsBenchmark(count: number, complex: boolean, repeats = 5) {
  const runs = Array.from({ length: repeats }, () => {
    const before = calibrationMs();
    const { report } = measurePhysics(count, complex);
    const calibration = (before + calibrationMs()) / 2;
    return { ...report, ratio: report.p95Ms / calibration };
  });
  const best = runs.toSorted((a, b) => a.ratio - b.ratio)[0]!;
  return { p50Ms: best.p50Ms, p95Ms: best.p95Ms, p95Ratio: Number(best.ratio.toFixed(4)) };
}
