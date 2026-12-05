import { describe, expect, it } from 'vitest';
import { pcmMetrics, ratioWithin, schedulingMetrics } from './kinetic-audio-metrics.ts';

describe('native audio evidence metrics', () => {
  it('measures known full-scale and silent PCM without inventing audible bounds', () => {
    expect(pcmMetrics(new Float32Array([0, 1, 0, -1]), 4)).toMatchObject({
      peak: 1,
      rms: Math.SQRT1_2,
      firstAudibleSeconds: 0.25,
      lastAudibleSeconds: 0.75,
    });
    expect(pcmMetrics(new Float32Array(4), 4)).toMatchObject({
      peak: 0,
      rms: 0,
      firstAudibleSeconds: null,
      lastAudibleSeconds: null,
    });
  });

  it('rejects nonfinite rendered samples and incorrect channel scaling', () => {
    for (const value of [NaN, Infinity, -Infinity])
      expect(() => pcmMetrics(new Float32Array([value]), 48000)).toThrow('nonfinite sample');
    expect(() => ratioWithin(0, 0, 0.5, 'silent')).toThrow('reference must be audible');
    expect(() => ratioWithin(0.5, 1, 0.25, 'wrong gain')).toThrow('unexpected measured ratio');
    expect(ratioWithin(0.25, 1, 0.25, 'quarter gain')).toBe(0.25);
  });

  it('uses the upper 95th percentile rather than dropping slow batches', () => {
    expect(schedulingMetrics([30, ...Array.from({ length: 29 }, (_, i) => i + 1)])).toMatchObject({
      batches: 30,
      p50MsPerFrame: 15,
      p95MsPerFrame: 29,
      maxMsPerFrame: 30,
    });
  });
});
