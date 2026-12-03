import { describe, expect, it } from 'vitest';
import { bodies, isPart } from './machine.ts';
import { step } from './machine-physics.ts';
import { drainImpact } from './machine-impacts.ts';
import { benchmarkScene } from './machine-benchmark-scenes.ts';

const WARMUP = 60;
const SAMPLES = 240;

function measure(count: number, complex: boolean) {
  const design = benchmarkScene(count, complex);
  const live = bodies(design);
  const start = performance.now();
  step(live, design.links);
  const coldMs = performance.now() - start;
  for (let i = 0; i < WARMUP; i++) {
    step(live, design.links);
    drainImpact(live);
  }
  const samples: number[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    const begin = performance.now();
    step(live, design.links);
    samples.push(performance.now() - begin);
    drainImpact(live);
  }
  samples.sort((a, b) => a - b);
  const percentile = (p: number) => Number(samples[Math.ceil(p * samples.length) - 1]!.toFixed(3));
  return {
    live,
    report: {
      fixture: complex ? 'mixed-v1' : 'gravity-v1',
      parts: count,
      links: design.links.length,
      samples: SAMPLES,
      warmup: WARMUP,
      coldMs: Number(coldMs.toFixed(3)),
      p50Ms: percentile(0.5),
      p95Ms: percentile(0.95),
      maxMs: percentile(1),
    },
  };
}

describe('Kinetic physics benchmark baseline', () => {
  it.each([0, 30, 100, 240])('measures gravity scene with %i parts', (count) => {
    const { live, report } = measure(count, false);
    console.info('KINETIC_BENCHMARK', JSON.stringify(report));
    expect(live).toHaveLength(count);
    const finite = live.every((body) => isPart(body) && [body.vx, body.vy, body.spin].every(Number.isFinite));
    expect(finite).toBe(true);
  }, 30_000);

  it('rebuilds independent physics worlds across 100 reset cycles', () => {
    const design = benchmarkScene(30, true);
    const baseline = bodies(design);
    for (let i = 0; i < 15; i++) step(baseline, design.links);
    for (let cycle = 0; cycle < 100; cycle++) {
      const live = bodies(design);
      for (let i = 0; i < 15; i++) step(live, design.links);
      expect(live).toEqual(baseline);
    }
  }, 30_000);

  it('measures a mixed 240-part scene and checks deterministic continuation', () => {
    const { live, report } = measure(240, true);
    console.info('KINETIC_BENCHMARK', JSON.stringify(report));
    expect(report.links).toBe(96);
    const finite = live.every((body) => isPart(body) && [body.vx, body.vy, body.spin].every(Number.isFinite));
    expect(finite).toBe(true);
    const design = benchmarkScene(240, true);
    const replay = bodies(design);
    for (let i = 0; i < 1 + WARMUP + SAMPLES; i++) {
      step(replay, design.links);
      drainImpact(replay);
    }
    expect(replay).toEqual(live);
  }, 30_000);
});
