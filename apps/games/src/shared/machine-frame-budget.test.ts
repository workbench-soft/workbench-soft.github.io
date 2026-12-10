import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { longIdScene, measureFrames } from '../../worker/machine-frame-benchmark.ts';
import type { Blueprint } from './machine.ts';
import { benchmarkScene } from './machine-benchmark-scenes.ts';

function measure(design: Blueprint, fixture: string) {
  const result = measureFrames(design, (ms) => vi.advanceTimersByTime(ms));
  const report = {
    fixture,
    parts: design.parts.length,
    ...result,
    estimatedFanout: [1, 4, 12].map((peers) => ({ peers, bytesPerSecond: result.bytesPerSecond * peers })),
  };
  console.info('KINETIC_FRAME_BUDGET', JSON.stringify(report));
  return report;
}

describe('Kinetic authoritative frame bandwidth baseline', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('measures the real mixed-scene frame payload', () => {
    const report = measure(benchmarkScene(240, true), 'mixed-v1');
    expect(report.frames).toBeGreaterThanOrEqual(59);
    expect(report.frames).toBeLessThanOrEqual(61);
    expect(report.tick).toBeGreaterThanOrEqual(230);
    expect(report.p95FrameBytes).toBeGreaterThan(0);
  });

  it('measures 240 dynamic bodies with maximum-length identifiers', () => {
    const design = longIdScene();
    const report = measure(design, 'dynamic-long-ids-v1');
    expect(report.frames).toBeGreaterThanOrEqual(12);
    expect(report.frames).toBeLessThan(59);
    expect(report.bytesPerSecond).toBeLessThanOrEqual(64 * 1024);
    expect(report.tick).toBeGreaterThanOrEqual(230);
    expect(report.p95FrameBytes).toBeGreaterThan(0);
  });
});
