import { describe, expect, it } from 'vitest';
import {
  frameRegressions,
  isBenchmarkBaseline,
  physicsRegressions,
  type BenchmarkBaseline,
} from './machine-benchmark-baseline.ts';

const stored: BenchmarkBaseline = {
  schemaVersion: 1,
  recorded: '2026-12-10',
  commit: 'local',
  runtime: 'node',
  tolerance: 0.1,
  frames: { mixed: { frames: 60, p95FrameBytes: 4000, bytesPerSecond: 40_000 } },
  physics: { mixed: { p50Ms: 2, p95Ms: 5, p95Ratio: 0.4 } },
  justified: {},
};

describe('Kinetic benchmark baseline comparison', () => {
  it('allows up to 10% growth and reports a larger one with its ratio', () => {
    const within = { mixed: { frames: 60, p95FrameBytes: 4400, bytesPerSecond: 44_000 } };
    expect(frameRegressions(stored, within)).toEqual([]);
    const over = { mixed: { frames: 60, p95FrameBytes: 4000, bytesPerSecond: 44_100 } };
    expect(frameRegressions(stored, over)).toEqual([
      { metric: 'mixed.bytesPerSecond', baseline: 40_000, current: 44_100, ratio: 1.103 },
    ]);
    expect(physicsRegressions(stored, { mixed: { p50Ms: 2, p95Ms: 6, p95Ratio: 0.45 } })).toEqual([
      { metric: 'mixed.p95Ratio', baseline: 0.4, current: 0.45, ratio: 1.125 },
    ]);
  });

  it('treats a missing case as a failure and an improvement as a pass', () => {
    expect(frameRegressions(stored, {})).toEqual([expect.objectContaining({ metric: 'mixed.missing' })]);
    expect(physicsRegressions(stored, {})).toEqual([expect.objectContaining({ metric: 'mixed.missing' })]);
    expect(physicsRegressions(stored, { mixed: { p50Ms: 1, p95Ms: 2, p95Ratio: 0.2 } })).toEqual([]);
  });

  it('skips only the metric that carries a recorded justification', () => {
    const justified = { ...stored, justified: { 'mixed.bytesPerSecond': 'Adds signal state per frame (#0000).' } };
    const now = { mixed: { frames: 60, p95FrameBytes: 5000, bytesPerSecond: 60_000 } };
    expect(frameRegressions(justified, now).map((r) => r.metric)).toEqual(['mixed.p95FrameBytes']);
  });

  it('rejects a baseline file with a looser tolerance or another schema', () => {
    expect(isBenchmarkBaseline(stored)).toBe(true);
    expect(isBenchmarkBaseline({ ...stored, tolerance: 0.25 })).toBe(false);
    expect(isBenchmarkBaseline({ ...stored, schemaVersion: 2 })).toBe(false);
    expect(isBenchmarkBaseline(null)).toBe(false);
  });
});
