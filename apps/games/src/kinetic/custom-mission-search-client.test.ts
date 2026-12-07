import { describe, expect, it, vi } from 'vitest';
import { runCustomMissionWorker } from './custom-mission-worker-client.ts';
import { executeCustomMissionJob } from './custom-mission-worker-job.ts';
import { createPlayerAttempt } from '../shared/machine-custom-attempt-record.ts';
import { customAttemptFixture } from './custom-attempt-fixture.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import { WORLD } from '../shared/machine.ts';

class SearchWorker extends EventTarget {
  terminate = vi.fn<() => void>();
  postMessage = vi.fn<Worker['postMessage']>();
  reply(result: unknown) {
    this.dispatchEvent(new MessageEvent('message', { data: { type: 'result', result } }));
  }
}

function fixture() {
  const worker = new SearchWorker();
  const controller = new AbortController();
  const attempt = createPlayerAttempt(customAttemptFixture(), [part('player-0', 'beam', WORLD, WORLD)]);
  const makeWorker = () => worker as unknown as Worker;
  return { worker, controller, attempt, makeWorker };
}

describe('Nearby search worker contract', () => {
  it('accepts only an available candidate for a search request', async () => {
    const { worker, controller, attempt, makeWorker } = fixture();
    const job = { kind: 'search' as const, attempt };
    const result = runCustomMissionWorker(job, controller.signal, makeWorker);
    expect(worker.postMessage).toHaveBeenCalledExactlyOnceWith(job, []);
    worker.reply({ kind: 'alternative', candidateIndex: 0, ticks: 130 });
    expect(await result).toEqual({ kind: 'alternative', candidateIndex: 0, ticks: 130 });
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it('rejects out-of-range and cross-job verdicts', async () => {
    for (const verdict of [
      { kind: 'alternative', candidateIndex: 7, ticks: 130 },
      { kind: 'alternative', candidateIndex: 0, ticks: 901 },
      { kind: 'solved', ticks: 130 },
    ]) {
      const { worker, controller, attempt, makeWorker } = fixture();
      const result = runCustomMissionWorker({ kind: 'search', attempt }, controller.signal, makeWorker);
      worker.reply(verdict);
      await expect(result).rejects.toThrow(/Invalid|Unexpected/);
      expect(worker.terminate).toHaveBeenCalledOnce();
    }
    const { worker, controller, attempt, makeWorker } = fixture();
    const result = runCustomMissionWorker({ kind: 'attempt', attempt }, controller.signal, makeWorker);
    worker.reply({ kind: 'no-alternative' });
    await expect(result).rejects.toThrow('Unexpected mission worker outcome');
  });

  it('dispatches search jobs to the actual shared solver', async () => {
    const { attempt } = fixture();
    expect(await executeCustomMissionJob({ kind: 'search', attempt })).toEqual({ kind: 'no-alternative' });
  });
});
