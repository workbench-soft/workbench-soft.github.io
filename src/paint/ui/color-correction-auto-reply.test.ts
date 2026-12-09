import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import { calculateAutoWork, type AutoWork } from './color-correction-auto-job';
import { admitAutoReply } from './color-correction-auto-reply';
import { startAutoCorrection } from './color-correction-auto-runner';

function fixture(): AutoWork {
  const pixels = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    const shade = 25 + Math.round((155 * i) / 255);
    pixels.set([shade, shade, shade, 255], i * 4);
  }
  const settings = defaultAdvancedCorrection();
  settings.values.shadows = 40;
  settings.advanced.balance = 20;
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

describe('Paint P25 Auto worker reply admission', () => {
  it('derives the exact visible changes instead of trusting the worker summary', () => {
    const work = fixture();
    const result = calculateAutoWork(work);
    expect(admitAutoReply(work, { ...result, changes: [] })).toEqual(result);
    expect(work.settings.values.exposure).toBe(0);
  });

  it('rejects malformed recipes, unknown reasons and changes to protected parameters', () => {
    const work = fixture();
    const result = calculateAutoWork(work);
    expect(admitAutoReply(work, null)).toBeNull();
    expect(admitAutoReply(work, { ...result, reasons: ['unknown'] })).toBeNull();
    expect(admitAutoReply(work, { ...result, reasons: ['exposure', 'exposure'] })).toBeNull();
    expect(admitAutoReply(work, { ...result, reasons: [...result.reasons, 'shadow-detail'] })).toBeNull();
    expect(admitAutoReply(work, { ...result, reasons: [...result.reasons, 'subtle-vibrance'] })).toBeNull();
    expect(admitAutoReply(work, { ...result, reasons: ['already-balanced'] })).toBeNull();
    for (const modify of [
      (next: typeof result) => (next.proposed.values.shadows = 0),
      (next: typeof result) => (next.proposed.strength = 50),
      (next: typeof result) => (next.proposed.advanced.balance = 0),
      (next: typeof result) => (next.proposed.values.exposure = Number.NaN),
      (next: typeof result) => (next.proposed.values.exposure = 5),
      (next: typeof result) => (next.proposed.values.exposure = 0.15),
      (next: typeof result) => (next.proposed.values.contrast = 1),
      (next: typeof result) => (next.proposed.values.temperature = 46),
      (next: typeof result) => (next.proposed.values.tint = -41),
      (next: typeof result) => (next.proposed.values.highlights = 1),
      (next: typeof result) => (next.proposed.values.vibrance = 3),
    ]) {
      const next = structuredClone(result);
      modify(next);
      expect(admitAutoReply(work, next)).toBeNull();
    }
  });

  it('falls back on invalid replies and ignores already-queued events from a retired worker', () => {
    vi.useFakeTimers();
    const work = fixture();
    const expected = calculateAutoWork(work);
    const worker = fakeWorker();
    const deliver = vi.fn();
    startAutoCorrection(work, deliver, () => worker);
    const receive = worker.onmessage!;
    const invalid = structuredClone(expected);
    invalid.proposed.values.exposure = 5;
    receive.call(worker, { data: invalid } as MessageEvent);
    expect(worker.terminate).toHaveBeenCalledOnce();
    receive.call(worker, { data: expected } as MessageEvent);
    expect(deliver).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(deliver).toHaveBeenCalledExactlyOnceWith(expected);
  });

  it('does not publish a retired worker reply or CPU fallback after cancellation', () => {
    vi.useFakeTimers();
    const work = fixture();
    const worker = fakeWorker();
    const deliver = vi.fn();
    const cancel = startAutoCorrection(work, deliver, () => worker);
    const receive = worker.onmessage!;
    receive.call(worker, { data: null } as MessageEvent);
    cancel();
    receive.call(worker, { data: calculateAutoWork(work) } as MessageEvent);
    vi.runAllTimers();
    expect(deliver).not.toHaveBeenCalled();
    expect(worker.terminate).toHaveBeenCalledOnce();
  });
});
