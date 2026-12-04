import { afterEach, describe, expect, it, vi } from 'vitest';
import { initialGraphTimers, timedRenderingAvailable } from './kinetic-audio-render-mode.ts';

afterEach(() => vi.unstubAllGlobals());

describe('native render capability boundaries', () => {
  it('requires both real render-clock operations', () => {
    expect(timedRenderingAvailable({})).toBe(false);
    expect(timedRenderingAvailable({ suspend() {} })).toBe(false);
    expect(timedRenderingAvailable({ suspend() {}, resume() {} })).toBe(true);
  });

  it('rejects delayed actions instead of inventing an offline clock', () => {
    vi.stubGlobal('window', globalThis);
    const clock = initialGraphTimers();
    let calls = 0;
    try {
      clock.schedule(() => calls++, 0);
      expect(() => clock.schedule(() => calls++, 80)).toThrow('cannot execute delayed actions');
      expect(calls).toBe(1);
    } finally {
      clock.restore();
    }
  });
});
