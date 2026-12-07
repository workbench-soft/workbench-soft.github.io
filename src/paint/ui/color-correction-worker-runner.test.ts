import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import { createColorWorkerRunner } from './color-correction-worker-runner';

function fixture() {
  const source = { pixels: new Uint8ClampedArray(4), width: 1, height: 1 };
  const worker = {
    onmessage: null,
    onmessageerror: null,
    onerror: null,
    postMessage: vi.fn(),
    terminate: vi.fn(),
  } as unknown as Worker;
  const calculate = vi.fn((_source: ColorScopeInput, view: number) => view * 2);
  const deliver = vi.fn();
  const runner = createColorWorkerRunner(
    source,
    calculate,
    deliver,
    () => worker,
    (_source, _view, value): value is number => typeof value === 'number' && Number.isFinite(value),
  );
  const receive = worker.onmessage!;
  return {
    runner,
    worker,
    calculate,
    deliver,
    reply: (data: unknown) => receive.call(worker, { data } as MessageEvent),
  };
}

afterEach(() => vi.useRealTimers());

describe('Paint P25 shared color worker lifecycle', () => {
  it('retires a malformed reply and publishes only the latest bounded CPU result', () => {
    vi.useFakeTimers();
    const { runner, worker, calculate, deliver, reply } = fixture();
    runner.request(1);
    runner.request(2);
    reply(null);
    expect(worker.terminate).toHaveBeenCalledOnce();
    reply({ id: 1, result: 999 });
    expect(deliver).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(calculate).toHaveBeenCalledTimes(2);
    expect(deliver).toHaveBeenCalledExactlyOnceWith(2, 4);
    runner.dispose();
  });

  it('ignores duplicate old replies without retiring a healthy worker', () => {
    vi.useFakeTimers();
    const { runner, worker, calculate, deliver, reply } = fixture();
    runner.request(1);
    runner.request(2);
    reply({ id: 1, result: 2 });
    reply({ id: 1, result: null });
    reply({ id: 2, result: 4 });
    expect(worker.terminate).not.toHaveBeenCalled();
    expect(calculate).not.toHaveBeenCalled();
    expect(deliver).toHaveBeenCalledExactlyOnceWith(2, 4);
    runner.dispose();
  });

  it('retries an invalid current result but cancels fallback on disposal', () => {
    vi.useFakeTimers();
    const { runner, worker, calculate, deliver, reply } = fixture();
    runner.request(1);
    reply({ id: 1, result: 'wrong' });
    runner.dispose();
    reply({ id: 1, result: 2 });
    vi.runAllTimers();
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(calculate).not.toHaveBeenCalled();
    expect(deliver).not.toHaveBeenCalled();
  });
});
