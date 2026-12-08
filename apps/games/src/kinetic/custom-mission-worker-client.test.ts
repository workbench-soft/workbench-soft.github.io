import { afterEach, describe, expect, it, vi } from 'vitest';
import { CUSTOM_MISSION_JOB_TIMEOUT, runCustomMissionWorker } from './custom-mission-worker-client.ts';
import { createPlayerAttempt } from '../shared/machine-custom-attempt-record.ts';
import { customAttemptFixture } from './custom-attempt-fixture.ts';
import type { CustomMissionVerificationJob } from './custom-mission-worker-protocol.ts';

const job: CustomMissionVerificationJob = { kind: 'attempt', attempt: createPlayerAttempt(customAttemptFixture(), []) };
class MissionWorker extends EventTarget {
  terminate = vi.fn<() => void>();
  postMessage = vi.fn<Worker['postMessage']>();
  reply(value: unknown) {
    this.dispatchEvent(new MessageEvent('message', { data: value }));
  }
}
function fixture() {
  const worker = new MissionWorker();
  const controller = new AbortController();
  const run = () => runCustomMissionWorker(job, controller.signal, () => worker as unknown as Worker);
  return { worker, controller, run };
}
afterEach(() => {
  vi.useRealTimers();
});

describe('Mission worker lifecycle', () => {
  it('accepts only a bounded verdict and terminates exactly once', async () => {
    const { worker, run } = fixture();
    const result = run();
    expect(worker.postMessage).toHaveBeenCalledExactlyOnceWith(job, []);
    worker.reply({ type: 'result', result: { kind: 'solved', ticks: 130 } });
    expect(await result).toEqual({ kind: 'solved', ticks: 130 });
    worker.reply({ type: 'error', message: 'late' });
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it('rejects malformed results, including forged outcomes outside the tick limit', async () => {
    const { worker, run } = fixture();
    const result = run();
    worker.reply({ type: 'result', result: { kind: 'solved', ticks: 901 } });
    await expect(result).rejects.toThrow('Invalid mission worker response');
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it('rejects a solved verdict outside the authored limit even when it is below the hard cap', async () => {
    const { worker, controller } = fixture();
    const attempt = createPlayerAttempt({ ...customAttemptFixture(), maxTicks: 60 }, []);
    const result = runCustomMissionWorker(
      { kind: 'attempt', attempt },
      controller.signal,
      () => worker as unknown as Worker,
    );
    worker.reply({ type: 'result', result: { kind: 'solved', ticks: 61 } });
    await expect(result).rejects.toThrow('exceeded the selected time limit');
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it('terminates immediately on cancellation and ignores late completion', async () => {
    const { worker, controller, run } = fixture();
    const result = run();
    controller.abort(Error('Cancelled'));
    worker.reply({ type: 'result', result: { kind: 'solved', ticks: 10 } });
    await expect(result).rejects.toThrow('Cancelled');
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it('times out without a UI-thread fallback and terminates the worker', async () => {
    vi.useFakeTimers();
    const { worker, run } = fixture();
    await Promise.all([
      expect(run()).rejects.toThrow('Local verification timed out'),
      vi.advanceTimersByTimeAsync(CUSTOM_MISSION_JOB_TIMEOUT),
    ]);
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('handles startup failure and worker errors without accepting a verdict', async () => {
    const { worker, run, controller } = fixture();
    await expect(
      runCustomMissionWorker(job, controller.signal, () => {
        throw Error('Worker unavailable');
      }),
    ).rejects.toThrow('Worker unavailable');
    const result = run();
    worker.dispatchEvent(new Event('error'));
    await expect(result).rejects.toThrow('Mission worker failed');
    expect(worker.terminate).toHaveBeenCalledOnce();
  });
});
