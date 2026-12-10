import type { Blueprint } from '../src/shared/machine.ts';
import { MachineSimulation } from './machine-simulation.ts';

export const FRAME_BENCHMARK_MS = 4000;

// Measures authoritative frame JSON on a fake clock; `advance` moves the
// injected timers, so the result is deterministic for a given build.
export function measureFrames(design: Blueprint, advance: (ms: number) => void) {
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
    advance(FRAME_BENCHMARK_MS);
  } finally {
    sim.stop();
  }
  const sorted = sizes.toSorted((a, b) => a - b);
  return {
    frames: sizes.length,
    p95FrameBytes: sorted[Math.ceil(sorted.length * 0.95) - 1] ?? 0,
    bytesPerSecond: Math.ceil((sizes.reduce((sum, size) => sum + size, 0) * 1000) / FRAME_BENCHMARK_MS),
    tick: sim.clock.tick,
  };
}

export function longIdScene(): Blueprint {
  return {
    parts: Array.from({ length: 240 }, (_, i) => ({
      id: ('bench-' + i).padEnd(48, 'x'),
      kind: 'steel',
      x: (i % 20) * 100,
      y: Math.floor(i / 20) * 100,
      a: 0,
    })),
    links: [],
  };
}
