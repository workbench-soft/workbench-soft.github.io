import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MachineSimulation } from '../../worker/machine-simulation.ts';
import { type Blueprint } from './machine.ts';
import { benchmarkScene } from './machine-benchmark-scenes.ts';

describe('Kinetic authoritative frame bandwidth baseline', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function measure(design: Blueprint, fixture: string) {
    const sim = new MachineSimulation();
    const sizes: number[] = [];
    const encoder = new TextEncoder();
    sim.reset(design);
    try {
      sim.play(design, -1, {
        hasPeers: () => true,
        broadcast: (value) => {
          if (value && typeof value === 'object' && 't' in value && value.t === 'frame')
            sizes.push(encoder.encode(JSON.stringify(value)).byteLength);
        },
        changed: () => undefined,
        victory: () => undefined,
      });
      vi.advanceTimersByTime(4000);
    } finally {
      sim.stop();
    }
    expect(sizes.length).toBeGreaterThanOrEqual(59);
    expect(sizes.length).toBeLessThanOrEqual(61);
    const sorted = sizes.toSorted((a, b) => a - b);
    const p95 = sorted[Math.ceil(sorted.length * 0.95) - 1]!;
    const bytesPerSecond = Math.ceil(sizes.reduce((sum, size) => sum + size, 0) / 4);
    console.info(
      'KINETIC_FRAME_BUDGET',
      JSON.stringify({
        fixture,
        parts: design.parts.length,
        frames: sizes.length,
        p95FrameBytes: p95,
        bytesPerSecond,
        estimatedFanout: [1, 4, 12].map((peers) => ({ peers, bytesPerSecond: bytesPerSecond * peers })),
      }),
    );
    expect(sim.clock.tick).toBeGreaterThan(200);
  }

  it('measures the real mixed-scene frame payload', () => {
    measure(benchmarkScene(240, true), 'mixed-v1');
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
    measure(design, 'dynamic-long-ids-v1');
  });
});
