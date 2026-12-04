import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSmartSelectionJobs } from './engine/smart-selection-jobs';
import type { SmartPrompt, SmartWorker } from './engine/smart-selection-types';

type SmartReply = Parameters<NonNullable<SmartWorker['onmessage']>>[0]['data'];

function workerFixture() {
  return {
    onmessage: null as SmartWorker['onmessage'],
    onerror: null as SmartWorker['onerror'],
    onmessageerror: null as SmartWorker['onmessageerror'],
    postMessage: vi.fn<SmartWorker['postMessage']>(),
    terminate: vi.fn(),
  };
}

function fixture() {
  const workers: ReturnType<typeof workerFixture>[] = [];
  const events = {
    current: vi.fn(() => true),
    createWorker: vi.fn(() => {
      const worker = workerFixture();
      workers.push(worker);
      return worker;
    }),
    pixels: vi.fn(() => new Uint8ClampedArray(16)),
    started: vi.fn(),
    progress: vi.fn(),
    result: vi.fn(),
    error: vi.fn(),
    failed: vi.fn(),
  };
  const jobs = createSmartSelectionJobs();
  const prompt = { id: 1, key: 'image:layer', w: 2, h: 2, x: 0, y: 1, method: 'fast' };
  const start = (patch: Partial<SmartPrompt> = {}) => jobs.start({ ...prompt, ...patch }, events);
  const reply = (data: SmartReply) => workers.at(-1)?.onmessage?.(new MessageEvent('message', { data }));
  return { jobs, events, workers, prompt, start, reply };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('Paint smart selection job ownership', () => {
  it('transfers image pixels once and reuses them across completed and superseding prompts', () => {
    const f = fixture();
    f.start();
    const rgba = f.events.pixels.mock.results[0].value;
    expect(f.workers[0].postMessage).toHaveBeenNthCalledWith(1, { ...f.prompt, rgba }, [rgba.buffer]);
    f.reply({ id: 1, w: 2, h: 2, mask: new Uint8Array(4), fallback: true });
    expect(f.events.result).toHaveBeenCalledWith(new Uint8Array(4), true);
    expect(vi.getTimerCount()).toBe(0);
    f.start({ id: 2 });
    f.start({ id: 3 });
    expect(f.events.createWorker).toHaveBeenCalledOnce();
    expect(f.events.pixels).toHaveBeenCalledOnce();
    expect(f.workers[0].postMessage).toHaveBeenNthCalledWith(3, { ...f.prompt, id: 3 });
    expect(vi.getTimerCount()).toBe(1);
    f.start({ id: 4, key: 'changed:layer' });
    expect(f.events.pixels).toHaveBeenCalledTimes(2);
  });

  it('ignores stale messages and error callbacks after cancellation and a replacement worker', () => {
    const f = fixture();
    f.start();
    const previous = f.workers[0];
    const staleMessage = previous.onmessage;
    const staleError = previous.onerror;
    const staleDecodeError = previous.onmessageerror;
    f.jobs.cancel();
    f.start({ id: 2 });
    const preventDefault = vi.fn();
    staleError?.({ message: 'old worker failed', preventDefault } as unknown as ErrorEvent);
    staleDecodeError?.();
    staleMessage?.(new MessageEvent('message', { data: { id: 1, phase: 'loading' } }));
    staleMessage?.(new MessageEvent('message', { data: { id: 1, w: 2, h: 2, mask: new Uint8Array(4) } }));
    expect(preventDefault).toHaveBeenCalledOnce();
    expect(previous.terminate).toHaveBeenCalledOnce();
    expect(f.workers[1].terminate).not.toHaveBeenCalled();
    expect(f.events.failed).not.toHaveBeenCalled();
    expect(f.events.progress).not.toHaveBeenCalled();
    expect(f.events.result).not.toHaveBeenCalled();
    f.reply({ id: 2, phase: 'encoding' });
    f.reply({ id: 2, w: 2, h: 2, mask: new Uint8Array(4) });
    expect(f.events.progress).toHaveBeenCalledWith('Analyzing image…');
    expect(f.events.result).toHaveBeenCalledOnce();
    expect(f.events.pixels).toHaveBeenCalledTimes(2);
  });

  it('invalidates superseded request handlers without terminating the reused worker', () => {
    const f = fixture();
    f.start();
    const staleError = f.workers[0].onerror;
    const staleMessage = f.workers[0].onmessage;
    f.start({ id: 2 });
    staleError?.({ message: 'superseded', preventDefault() {} } as ErrorEvent);
    staleMessage?.(new MessageEvent('message', { data: { id: 1, error: 'superseded' } }));
    f.reply({ id: 1, w: 2, h: 2, mask: new Uint8Array(4) });
    expect(f.workers[0].terminate).not.toHaveBeenCalled();
    expect(f.events.failed).not.toHaveBeenCalled();
    expect(f.events.error).not.toHaveBeenCalled();
    expect(f.events.result).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(1);
  });

  it('finishes invalidated image/layer work while retaining a reusable worker cache', () => {
    const f = fixture();
    f.start();
    f.jobs.finish();
    f.reply({ id: 1, phase: 'decoding' });
    f.reply({ id: 1, w: 2, h: 2, mask: new Uint8Array(4) });
    vi.runAllTimers();
    expect(f.events.progress).not.toHaveBeenCalled();
    expect(f.events.result).not.toHaveBeenCalled();
    expect(f.events.failed).not.toHaveBeenCalled();
    f.start({ id: 2 });
    expect(f.events.createWorker).toHaveBeenCalledOnce();
    expect(f.events.pixels).toHaveBeenCalledOnce();
  });

  it.each([
    ['fast', 15000],
    ['ai', 180000],
  ] as const)('uses the %s timeout and releases only the timed-out job', (method, timeout) => {
    const f = fixture();
    f.start({ method });
    vi.advanceTimersByTime(timeout - 1);
    expect(f.events.failed).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(f.events.failed).toHaveBeenCalledWith('Recognition timed out.');
    expect(f.workers[0].terminate).toHaveBeenCalledOnce();
    f.start({ id: 2, method });
    expect(f.workers).toHaveLength(2);
    f.jobs.cancel();
    vi.runAllTimers();
    expect(f.events.failed).toHaveBeenCalledOnce();
  });

  it('retransfers the image after a worker-reported failure without discarding its loaded model', () => {
    const f = fixture();
    f.start();
    f.reply({ id: 1, error: 'No object found' });
    expect(f.events.error).toHaveBeenCalledWith('No object found');
    expect(vi.getTimerCount()).toBe(0);
    f.start({ id: 2 });
    expect(f.events.createWorker).toHaveBeenCalledOnce();
    expect(f.events.pixels).toHaveBeenCalledTimes(2);
    expect(f.workers[0].terminate).not.toHaveBeenCalled();
  });

  it('rejects malformed mask dimensions and worker message decoding errors', () => {
    const f = fixture();
    f.start();
    f.reply({ id: 1, w: 2, h: 2, mask: new Uint8Array(3) });
    expect(f.events.failed).toHaveBeenLastCalledWith('Unexpected mask size.');
    expect(f.workers[0].terminate).toHaveBeenCalledOnce();
    f.start({ id: 2 });
    f.workers[1].onmessageerror?.();
    expect(f.events.failed).toHaveBeenLastCalledWith('Could not read the recognition result.');
    expect(f.workers[1].terminate).toHaveBeenCalledOnce();
    expect(f.events.result).not.toHaveBeenCalled();
  });

  it('discards late replies when the engine document or gesture is no longer current', () => {
    const f = fixture();
    f.start();
    f.events.current.mockReturnValue(false);
    f.reply({ id: 1, w: 2, h: 2, mask: new Uint8Array(4) });
    f.reply({ id: 1, error: 'stale' });
    vi.runAllTimers();
    expect(f.events.result).not.toHaveBeenCalled();
    expect(f.events.error).not.toHaveBeenCalled();
    expect(f.events.failed).not.toHaveBeenCalled();
    expect(f.workers[0].terminate).toHaveBeenCalledOnce();
  });

  it('releases the request after worker creation or pixel transfer fails', () => {
    const f = fixture();
    f.events.createWorker.mockImplementationOnce(() => {
      throw new Error('Workers blocked');
    });
    f.start();
    expect(f.events.failed).toHaveBeenLastCalledWith('Workers blocked');
    f.events.pixels.mockImplementationOnce(() => {
      throw new Error('Pixel read failed');
    });
    f.start({ id: 2 });
    expect(f.events.failed).toHaveBeenLastCalledWith('Pixel read failed');
    expect(f.workers[0].terminate).toHaveBeenCalledOnce();
    expect(f.workers[0].postMessage).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
    f.start({ id: 3 });
    expect(f.workers).toHaveLength(2);
  });

  it('keeps the standalone runtime synchronized with TypeScript', () => {
    const source = readFileSync(new URL('./engine/smart-selection-jobs.ts', import.meta.url), 'utf8');
    const runtime = readFileSync(
      new URL('../../public/paint/modules/smart-selection-jobs.js', import.meta.url),
      'utf8',
    );
    const compilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, removeComments: true };
    const compile = (input: string) => ts.transpileModule(input, { compilerOptions }).outputText;
    expect(compile(runtime)).toBe(compile(source));
  });
});
