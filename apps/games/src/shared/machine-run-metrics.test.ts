import { describe, expect, it, vi } from 'vitest';
import { RunMetrics } from '../../worker/machine-run-metrics.ts';

describe('Kinetic run telemetry', () => {
  it('aggregates one window and flushes a partial window without identifiers', () => {
    const log = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    try {
      const metrics = new RunMetrics();
      metrics.start(0);
      for (let i = 1; i <= 100; i++) metrics.tick(i);
      metrics.frame(4, 1024, 1000);
      metrics.frame(12, 0, 2000);
      metrics.frame(8, 2048, 15000);
      expect(log).toHaveBeenCalledTimes(1);
      expect(log).toHaveBeenLastCalledWith('KINETIC_RUN_METRICS', {
        schemaVersion: 1,
        reason: 'window',
        elapsedMs: 15000,
        ticks: 100,
        tickElapsedP95Ms: 95,
        pendingMax: 12,
        frames: 2,
        skippedFrames: 1,
        payloadBytes: 3072,
        payloadBytesPerSecond: 205,
      });
      metrics.tick(2);
      metrics.flush('stop', 16000);
      metrics.flush('stop', 17000);
      expect(log).toHaveBeenCalledTimes(2);
      expect(log).toHaveBeenLastCalledWith(
        'KINETIC_RUN_METRICS',
        expect.objectContaining({ reason: 'stop', ticks: 1, frames: 0, payloadBytes: 0, pendingMax: 0 }),
      );
    } finally {
      log.mockRestore();
    }
  });
});
