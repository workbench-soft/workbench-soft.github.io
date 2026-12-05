import { describe, expect, it } from 'vitest';
import { neuralWorkerFixture as fixture } from './neural-upscale-worker-fixture';

describe('Paint neural upscale worker lifetime', () => {
  it.each(['result', 'error'] as const)(
    'settles one %s and detaches all handlers before notifying consumers',
    (kind) => {
      const f = fixture();
      const pendingMessage = f.worker.onmessage!;
      const pendingError = f.worker.onerror!;
      f.events[kind].mockImplementation(() => {
        expect(f.worker.onmessage).toBeNull();
        expect(f.worker.onerror).toBeNull();
        expect(f.worker.onmessageerror).toBeNull();
      });
      f.send(kind === 'result' ? { result: f.result } : { error: 'Model failed' });
      pendingMessage(new MessageEvent('message', { data: { result: f.result } }));
      pendingMessage(new MessageEvent('message', { data: { message: 'Stale' } }));
      pendingError();
      expect(f.events[kind]).toHaveBeenCalledTimes(1);
      expect(f.events[kind === 'result' ? 'error' : 'result']).not.toHaveBeenCalled();
      expect(f.events.progress).not.toHaveBeenCalled();
    },
  );

  it.each(['onerror', 'onmessageerror'] as const)('settles %s once and rejects further results', (name) => {
    const f = fixture();
    const pendingMessage = f.worker.onmessage!;
    f.worker[name]?.();
    pendingMessage(new MessageEvent('message', { data: { result: f.result } }));
    expect(f.events.error).toHaveBeenCalledExactlyOnceWith(
      'The neural runtime could not start. Try another browser or smaller image.',
    );
    expect(f.events.result).not.toHaveBeenCalled();
  });

  it('ignores late messages and failures after the active job changes', () => {
    const f = fixture();
    const pendingMessage = f.worker.onmessage!;
    const pendingError = f.worker.onerror!;
    f.events.current.mockReturnValue(false);
    pendingMessage(new MessageEvent('message', { data: null }));
    pendingError();
    expect(f.events.progress).not.toHaveBeenCalled();
    expect(f.events.result).not.toHaveBeenCalled();
    expect(f.events.error).not.toHaveBeenCalled();
    expect(f.worker.onmessage).toBeNull();
  });

  it('does not disguise errors from a valid result consumer as malformed worker data', () => {
    const f = fixture();
    f.events.result.mockImplementation(() => {
      throw new Error('Consumer failed');
    });
    expect(() => f.send({ result: f.result })).toThrow('Consumer failed');
    expect(f.events.error).not.toHaveBeenCalled();
    expect(f.worker.onmessage).toBeNull();
  });
});
