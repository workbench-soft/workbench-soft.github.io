import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MachineSimulation } from '../../worker/machine-simulation.ts';
import type { Blueprint } from './machine.ts';
import { benchmarkScene } from './machine-benchmark-scenes.ts';

function measure(design: Blueprint, fixture: string) {
  const sim = new MachineSimulation();
  const sizes: number[] = [];
  const encoder = new TextEncoder();
  sim.reset(design);
  try {
    sim.play(design, -1, {
      hasPeers: () => true,
      broadcast: (value) => {
        if (value && typeof value === 'object' && 't' in value && value.t === 'frame') {
          sizes.push(encoder.encode(JSON.stringify(value)).byteLength);
        }
      },
      changed: () => undefined,
      victory: () => undefined,
    });
    vi.advanceTimersByTime(4000);
  } finally {
    sim.stop();
  }
  const sorted = sizes.toSorted((a, b) => a - b);
  const p95 = sorted[Math.ceil(sorted.length * 0.95) - 1] ?? 0;
  const bytesPerSecond = Math.ceil(sizes.reduce((sum, size) => sum + size, 0) / 4);
  const report = {
    fixture,
    parts: design.parts.length,
    frames: sizes.length,
    p95FrameBytes: p95,
    bytesPerSecond,
    estimatedFanout: [1, 4, 12].map((peers) => ({ peers, bytesPerSecond: bytesPerSecond * peers })),
  };
  console.info('KINETIC_FRAME_BUDGET', JSON.stringify(report));
  return { ...report, tick: sim.clock.tick };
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
    const design: Blueprint = {
      parts: Array.from({ length: 240 }, (_, i) => ({
        id: ('bench-' + i).padEnd(48, 'x'),
        kind: 'steel',
        x: (i % 20) * 100,
        y: Math.floor(i / 20) * 100,
        a: 0,
      })),
      links: [],
    };
    const report = measure(design, 'dynamic-long-ids-v1');
    expect(report.frames).toBeGreaterThanOrEqual(12);
    expect(report.frames).toBeLessThan(59);
    expect(report.bytesPerSecond).toBeLessThanOrEqual(64 * 1024);
    expect(report.tick).toBeGreaterThanOrEqual(230);
    expect(report.p95FrameBytes).toBeGreaterThan(0);
  });
});
