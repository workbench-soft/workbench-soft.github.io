import { describe, expect, it } from 'vitest';
import { bodies, isPart } from './machine.ts';
import { step } from './machine-physics.ts';
import { drainImpact } from './machine-impacts.ts';
import { benchmarkScene } from './machine-benchmark-scenes.ts';
import { BENCHMARK_SAMPLES, BENCHMARK_WARMUP, measurePhysics as measure } from './machine-benchmark-measure.ts';

describe('Kinetic physics benchmark baseline', () => {
  it.each([0, 30, 100, 240])('measures gravity scene with %i parts', (count) => {
    const { live, report } = measure(count, false);
    console.info('KINETIC_BENCHMARK', JSON.stringify(report));
    expect(live).toHaveLength(count);
    const finite = live.every((body) => isPart(body) && [body.vx, body.vy, body.spin].every(Number.isFinite));
    expect(finite).toBe(true);
  });

  it('rebuilds independent physics worlds across 100 reset cycles', () => {
    const design = benchmarkScene(30, true);
    const baseline = bodies(design);
    for (let i = 0; i < 15; i++) step(baseline, design.links);
    for (let cycle = 0; cycle < 100; cycle++) {
      const live = bodies(design);
      for (let i = 0; i < 15; i++) step(live, design.links);
      expect(live).toEqual(baseline);
    }
  });

  it('measures a mixed 240-part scene and checks deterministic continuation', () => {
    const { live, report } = measure(240, true);
    console.info('KINETIC_BENCHMARK', JSON.stringify(report));
    expect(report.links).toBe(96);
    const finite = live.every((body) => isPart(body) && [body.vx, body.vy, body.spin].every(Number.isFinite));
    expect(finite).toBe(true);
    const design = benchmarkScene(240, true);
    const replay = bodies(design);
    for (let i = 0; i < 1 + BENCHMARK_WARMUP + BENCHMARK_SAMPLES; i++) {
      step(replay, design.links);
      drainImpact(replay);
    }
    expect(replay).toEqual(live);
  });
});
