// W01/E03: stored benchmark baselines. A metric may not regress more than the
// baseline tolerance (10%) without a recorded justification for that metric.
export type FrameBenchmark = { frames: number; p95FrameBytes: number; bytesPerSecond: number };
// Physics p95 is divided by a fixed CPU calibration loop, so runners of
// different speed compare the same workload ratio instead of milliseconds.
export type PhysicsBenchmark = { p50Ms: number; p95Ms: number; p95Ratio: number };

export type BenchmarkBaseline = {
  schemaVersion: 1;
  recorded: string;
  commit: string;
  runtime: string;
  tolerance: number;
  frames: Record<string, FrameBenchmark>;
  physics: Record<string, PhysicsBenchmark>;
  justified: Record<string, string>;
};

export type BenchmarkRegression = { metric: string; baseline: number; current: number; ratio: number };

function worse(metric: string, baseline: number, current: number, tolerance: number) {
  if (!(baseline > 0) || !Number.isFinite(current)) return undefined;
  const ratio = current / baseline;
  return ratio > 1 + tolerance ? { metric, baseline, current, ratio: Number(ratio.toFixed(3)) } : undefined;
}

export function frameRegressions(
  baseline: BenchmarkBaseline,
  current: Record<string, FrameBenchmark>,
): BenchmarkRegression[] {
  const found: BenchmarkRegression[] = [];
  for (const [id, base] of Object.entries(baseline.frames)) {
    const now = current[id];
    if (!now) {
      found.push({ metric: id + '.missing', baseline: 1, current: 0, ratio: 0 });
      continue;
    }
    for (const key of ['bytesPerSecond', 'p95FrameBytes'] as const) {
      const regression = worse(id + '.' + key, base[key], now[key], baseline.tolerance);
      if (regression) found.push(regression);
    }
  }
  return found.filter((regression) => !Object.hasOwn(baseline.justified, regression.metric));
}

export function physicsRegressions(
  baseline: BenchmarkBaseline,
  current: Record<string, PhysicsBenchmark>,
): BenchmarkRegression[] {
  const found: BenchmarkRegression[] = [];
  for (const [id, base] of Object.entries(baseline.physics)) {
    const regression = worse(id + '.p95Ratio', base.p95Ratio, current[id]?.p95Ratio ?? Number.NaN, baseline.tolerance);
    if (regression) found.push(regression);
    else if (!current[id]) found.push({ metric: id + '.missing', baseline: 1, current: 0, ratio: 0 });
  }
  return found.filter((regression) => !Object.hasOwn(baseline.justified, regression.metric));
}

export function isBenchmarkBaseline(value: unknown): value is BenchmarkBaseline {
  const v = value as Partial<BenchmarkBaseline> | null;
  return (
    !!v &&
    v.schemaVersion === 1 &&
    typeof v.tolerance === 'number' &&
    v.tolerance > 0 &&
    v.tolerance <= 0.1 &&
    typeof v.frames === 'object' &&
    typeof v.physics === 'object' &&
    typeof v.justified === 'object'
  );
}
