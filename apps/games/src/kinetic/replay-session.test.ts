import { describe, expect, it, vi } from 'vitest';
import { ReplaySession } from './replay-session.ts';
import { replayFixture, previewIndex } from './replay-test-fixture.ts';

class PreviewWorker extends EventTarget {
  terminate = vi.fn<() => void>();
  postMessage = vi.fn<Worker['postMessage']>();
  message(value: unknown) {
    this.dispatchEvent(new MessageEvent('message', { data: value }));
  }
}
describe('Isolated replay preparation', () => {
  it('cancels delayed capture and ignores every late worker event after replacement', async () => {
    const workers: PreviewWorker[] = [],
      changed = vi.fn<() => void>();
    const session = new ReplaySession(changed, () => {
      const worker = new PreviewWorker();
      workers.push(worker);
      return worker as unknown as Worker;
    });
    let finish!: (value: unknown) => void, signal!: AbortSignal;
    const loading = session.open((abort) => {
      signal = abort;
      return new Promise((resolve) => {
        finish = resolve;
      });
    });
    session.cancel();
    expect(signal.aborted).toBe(true);
    finish({});
    await loading;
    expect(workers).toHaveLength(0);
    const document = await replayFixture(),
      index = previewIndex();
    await session.open(async () => document);
    expect(workers[0].postMessage).toHaveBeenCalledExactlyOnceWith(document, []);
    workers[0].message({ t: 'progress', tick: 4 });
    expect(session.view.tick).toBe(4);
    await session.open(async () => document);
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    workers[0].message({ t: 'ready', document, index });
    expect(session.view.status).toBe('preparing');
    workers[1].message({ t: 'ready', document, index });
    expect(session.view).toMatchObject({ status: 'ready', document, index });
    expect(workers[1].terminate).toHaveBeenCalledOnce();
    session.dispose();
    workers[1].message({ t: 'error', message: 'late' });
    expect(session.view.status).toBe('ready');
  });
  it('reports capture, worker creation and worker execution failures without touching editor state', async () => {
    const failed = new ReplaySession(vi.fn<() => void>(), () => {
      throw Error('Worker blocked');
    });
    await failed.open(async () => {
      throw Error('Capture timed out');
    });
    expect(failed.view).toMatchObject({ status: 'error', message: 'Capture timed out' });
    await failed.open(async () => ({}));
    expect(failed.view).toMatchObject({ status: 'error', message: 'Worker blocked' });
    const worker = new PreviewWorker(),
      session = new ReplaySession(vi.fn<() => void>(), () => worker as unknown as Worker);
    await session.open(async () => ({}));
    worker.message({ t: 'error', message: 'The recorded result could not be reproduced.' });
    expect(session.view).toMatchObject({ status: 'error', message: 'The recorded result could not be reproduced.' });
    expect(worker.terminate).toHaveBeenCalledOnce();
  });
});
