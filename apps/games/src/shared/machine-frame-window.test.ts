import { describe, expect, it } from 'vitest';
import { acknowledgeFrame, MAX_UNACKED_FRAMES, reserveFrame } from '../../worker/machine-frame-window.ts';

describe('Kinetic per-connection frame credits', () => {
  it('bounds stalled clients without affecting independent healthy clients', () => {
    const stalled = { sent: 0, acknowledged: 0 };
    const healthy = { sent: 0, acknowledged: 0 };
    const accepted: boolean[] = [];
    for (let i = 1; i <= MAX_UNACKED_FRAMES; i++) {
      expect(reserveFrame(stalled)).toBe(true);
      expect(reserveFrame(healthy)).toBe(true);
      if (i % 4 === 0) accepted.push(acknowledgeFrame(healthy, i));
    }
    expect(accepted).toEqual(Array.from({ length: Math.floor(MAX_UNACKED_FRAMES / 4) }, () => true));
    expect(reserveFrame(stalled)).toBe(false);
    expect(reserveFrame(healthy)).toBe(true);
    expect(stalled.sent).toBe(MAX_UNACKED_FRAMES);
    expect(acknowledgeFrame(stalled, MAX_UNACKED_FRAMES)).toBe(true);
    expect(reserveFrame(stalled)).toBe(true);
  });

  it('rejects future, invalid and replayed acknowledgement counts', () => {
    const window = { sent: 8, acknowledged: 4 };
    for (const count of [9, 4, 3, -1, 5.5, NaN, Infinity, '8', undefined]) {
      expect(acknowledgeFrame(window, count)).toBe(false);
    }
    expect(window.acknowledged).toBe(4);
    expect(acknowledgeFrame(window, 8)).toBe(true);
    expect(window.acknowledged).toBe(8);
  });
});
