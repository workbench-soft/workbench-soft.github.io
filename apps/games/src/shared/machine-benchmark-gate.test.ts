import { readFileSync, writeFileSync } from 'node:fs';
import { arch, cpus, platform } from 'node:os';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { benchmarkScene } from './machine-benchmark-scenes.ts';
import { physicsBenchmark } from './machine-benchmark-measure.ts';
import { longIdScene, measureFrames } from '../../worker/machine-frame-benchmark.ts';
import {
  frameRegressions,
  isBenchmarkBaseline,
  physicsRegressions,
  type FrameBenchmark,
  type BenchmarkBaseline,
  type PhysicsBenchmark,
} from './machine-benchmark-baseline.ts';

// W01/E03 gate. Frame bytes are deterministic and always checked. Timing runs
// with KINETIC_BENCH=1; it fails only against KINETIC_BENCH_BASE, the parent
// commit measured on the same runner. The spike-bound gravity case is reported.
const BASELINE = new URL('../../benchmarks/kinetic-baseline.json', import.meta.url);
const baseline: unknown = JSON.parse(readFileSync(BASELINE, 'utf8'));
const timing = process.env.KINETIC_BENCH === '1';
const frames: Record<string, FrameBenchmark> = {};
const physics: Record<string, PhysicsBenchmark> = {};
const runtime = `node ${process.version} ${platform()} ${arch()} ${cpus()[0]?.model ?? 'cpu'}`.trim();
const base = process.env.KINETIC_BENCH_BASE;

function timingBaseline(stored: BenchmarkBaseline): BenchmarkBaseline | undefined {
  if (!base) return undefined;
  const previous = JSON.parse(readFileSync(base, 'utf8')) as { physics?: Record<string, PhysicsBenchmark> };
  const gated = Object.entries(previous.physics ?? {}).filter(([id]) => id === 'mixed-v1-240');
  return { ...stored, physics: Object.fromEntries(gated) };
}

function frameCase(design: ReturnType<typeof longIdScene>) {
  vi.useFakeTimers();
  try {
    const { frames: count, p95FrameBytes, bytesPerSecond } = measureFrames(design, (ms) => vi.advanceTimersByTime(ms));
    return { frames: count, p95FrameBytes, bytesPerSecond };
  } finally {
    vi.useRealTimers();
  }
}

describe('Kinetic stored benchmark baseline', () => {
  if (!isBenchmarkBaseline(baseline)) throw new Error('benchmarks/kinetic-baseline.json is invalid');

  it('keeps 240-part frame payloads within 10% of the stored baseline', () => {
    frames['mixed-v1-240'] = frameCase(benchmarkScene(240, true));
    frames['dynamic-long-ids-v1-240'] = frameCase(longIdScene());
    console.info('KINETIC_FRAME_BASELINE', JSON.stringify(frames));
    expect(frameRegressions(baseline, frames)).toEqual([]);
  }, 60_000);

  it.runIf(timing)(
    'keeps calibrated physics p95 within 10% of the parent commit',
    () => {
      const reference = timingBaseline(baseline);
      // A regression must persist across three attempts; each keeps the best case.
      for (let attempt = 0; attempt < 3; attempt++) {
        for (const [id, complex] of [
          ['gravity-v1-240', false],
          ['mixed-v1-240', true],
        ] as const) {
          const next = physicsBenchmark(240, complex);
          if (!physics[id] || next.p95Ratio < physics[id].p95Ratio) physics[id] = next;
        }
        if (!reference || physicsRegressions(reference, physics).length === 0) break;
      }
      console.info('KINETIC_PHYSICS_BASELINE', JSON.stringify({ runtime, physics }));
      expect(reference ? physicsRegressions(reference, physics) : []).toEqual([]);
    },
    300_000,
  );

  afterAll(() => {
    const commit = process.env.GITHUB_SHA ?? 'local';
    const report = process.env.KINETIC_BENCH_REPORT;
    if (report) {
      const regressions = [
        ...frameRegressions(baseline, frames),
        ...physicsRegressions(timingBaseline(baseline) ?? { ...baseline, physics: {} }, physics),
      ];
      const data = { recorded: new Date().toISOString(), commit, runtime, timing, frames, physics, regressions };
      writeFileSync(report, JSON.stringify(data, null, 2) + '\n');
    }
    if (process.env.KINETIC_BENCH_WRITE !== '1' || !timing) return;
    const next = { ...baseline, recorded: new Date().toISOString().slice(0, 10), commit, runtime, frames, physics };
    writeFileSync(BASELINE, JSON.stringify(next, null, 2) + '\n');
  });
});
