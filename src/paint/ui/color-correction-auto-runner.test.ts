import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import { calculateAutoWork, type AutoWork } from './color-correction-auto-job';
import { autoPanelCorrection } from './color-correction-panel-model';
import { startAutoCorrection } from './color-correction-auto-runner';

function fixture(): AutoWork {
  const pixels = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    const shade = 25 + Math.round((155 * i) / 255);
    pixels.set([shade, shade, shade, 255], i * 4);
  }
  const settings = defaultAdvancedCorrection();
  settings.values.shadows = 10;
  return { source: { pixels, width: 256, height: 1 }, settings, locked: ['shadows'] };
}

function fakeWorker() {
  return {
    onmessage: null,
    onmessageerror: null,
    onerror: null,
    postMessage: vi.fn(),
    terminate: vi.fn(),
  } as unknown as Worker;
}

afterEach(() => vi.useRealTimers());

describe('P25 cancelable Auto worker', () => {
  it('uses exactly the manual parameter contract and preserves locks', () => {
    const work = fixture();
    const result = calculateAutoWork(work);
    expect(result).toEqual(autoPanelCorrection(work.source, work.settings, new Set(work.locked)));
    expect(result.proposed.values.shadows).toBe(10);
    expect(result.proposed.values.exposure).toBeGreaterThan(0);
    expect(work.settings.values.exposure).toBe(0);
  });

  it('delivers a worker result once and releases the worker and watchdog', () => {
    vi.useFakeTimers();
    const worker = fakeWorker();
    const deliver = vi.fn();
    const work = fixture();
    startAutoCorrection(work, deliver, () => worker);
    expect(worker.postMessage).toHaveBeenCalledWith(work);
    const receive = worker.onmessage!;
    const result = calculateAutoWork(work);
    receive.call(worker, { data: result } as MessageEvent);
    receive.call(worker, { data: result } as MessageEvent);
    vi.runAllTimers();
    expect(deliver).toHaveBeenCalledExactlyOnceWith(result);
    expect(worker.terminate).toHaveBeenCalledTimes(1);
  });

  it('terminates canceled workers and rejects a late result even if already queued', () => {
    vi.useFakeTimers();
    const worker = fakeWorker();
    const deliver = vi.fn();
    const work = fixture();
    const cancel = startAutoCorrection(work, deliver, () => worker);
    const receive = worker.onmessage!;
    cancel();
    receive.call(worker, { data: calculateAutoWork(work) } as MessageEvent);
    vi.runAllTimers();
    expect(deliver).not.toHaveBeenCalled();
    expect(worker.terminate).toHaveBeenCalledTimes(1);
  });

  it('falls back after an unavailable or stalled worker with identical parameters', () => {
    vi.useFakeTimers();
    const work = fixture();
    const unavailable = vi.fn();
    startAutoCorrection(work, unavailable, () => {
      throw new Error('unavailable');
    });
    vi.runAllTimers();
    expect(unavailable).toHaveBeenCalledExactlyOnceWith(calculateAutoWork(work));
    const stalled = vi.fn();
    const worker = fakeWorker();
    startAutoCorrection(work, stalled, () => worker);
    vi.runAllTimers();
    expect(stalled).toHaveBeenCalledExactlyOnceWith(calculateAutoWork(work));
    expect(worker.terminate).toHaveBeenCalledTimes(1);
  });

  it('cancels the queued CPU fallback before it can publish', () => {
    vi.useFakeTimers();
    const deliver = vi.fn();
    const cancel = startAutoCorrection(fixture(), deliver, () => {
      throw new Error('unavailable');
    });
    cancel();
    vi.runAllTimers();
    expect(deliver).not.toHaveBeenCalled();
  });
});
