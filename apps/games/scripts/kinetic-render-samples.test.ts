import { describe, expect, it } from 'vitest';
import { frameCadenceStats, renderSampleStats } from './kinetic-render-samples.ts';

describe('render benchmark samples', () => {
  it('keeps chronological raw values and the existing percentile convention', () => {
    const samples = [20, 1, ...Array.from({ length: 18 }, (_, i) => i + 2)];
    expect(renderSampleStats(samples)).toEqual({
      medianMs: 11,
      p95Ms: 20,
      maxMs: 20,
      samplesMs: samples,
    });
    expect(samples.slice(0, 2)).toEqual([20, 1]);
  });

  it('measures delivered cadence independently of rendering work', () => {
    expect(frameCadenceStats([16, 16, 68])).toEqual({
      medianMs: 16,
      p95Ms: 68,
      maxMs: 68,
      samplesMs: [16, 16, 68],
      meanFps: 30,
    });
  });

  it('rejects empty, invalid and zero-duration cadence samples', () => {
    expect(() => renderSampleStats([])).toThrow('Invalid render samples');
    expect(() => renderSampleStats([NaN])).toThrow('Invalid render samples');
    expect(() => renderSampleStats([-1])).toThrow('Invalid render samples');
    expect(() => frameCadenceStats([16, 0])).toThrow('Invalid frame cadence');
    expect(renderSampleStats([0]).p95Ms).toBe(0);
  });
});
