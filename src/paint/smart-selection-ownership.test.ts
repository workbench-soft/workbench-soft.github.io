import { describe, expect, it, vi } from 'vitest';
import { smartSessionFixture } from './smart-selection-fixture';

describe('Paint smart selection ownership', () => {
  it('ignores superseded callbacks after retiring an in-flight worker', () => {
    const f = smartSessionFixture();
    f.start();
    const oldError = f.workers[0].onerror!;
    const oldReply = f.workers[0].onmessage!;
    f.start();
    oldError({ message: 'old failure', preventDefault: vi.fn() });
    oldReply({ data: { id: 1, phase: 'encoding' } } as MessageEvent);
    expect(f.workers).toHaveLength(2);
    expect(f.workers[0].terminate).toHaveBeenCalledOnce();
    expect(f.workers[1].terminate).not.toHaveBeenCalled();
    expect(f.ports.finish).not.toHaveBeenCalled();
    expect(f.ports.progress.mock.calls).toEqual([['Identifying object…'], ['Identifying object…']]);
    f.reply({ id: 2, w: 64, h: 32, mask: new Uint8Array(64 * 32) });
    expect(f.result).toHaveBeenCalledOnce();
  });

  it('cancels only its own request and isolates a replacement from stale errors and timeouts', () => {
    const f = smartSessionFixture();
    f.start();
    const oldError = f.workers[0].onerror!;
    const oldReply = f.workers[0].onmessage!;
    const oldTimeout = [...f.timers.values()][0];
    f.session.cancel();
    expect(f.context.request).toBe(2);
    expect(f.workers[0].terminate).toHaveBeenCalledOnce();
    expect(f.ports.say).toHaveBeenLastCalledWith('Recognition cancelled. Previous selection preserved.');
    expect(f.result).not.toHaveBeenCalled();
    f.start();
    const finishCount = f.ports.finish.mock.calls.length;
    oldError({ message: 'old worker failed', preventDefault: vi.fn() });
    oldReply({ data: { id: 1, w: 64, h: 32, mask: new Uint8Array(64 * 32) } } as MessageEvent);
    oldTimeout();
    expect(f.workers[1].terminate).not.toHaveBeenCalled();
    expect(f.ports.finish).toHaveBeenCalledTimes(finishCount);
    expect(f.ports.pending).toHaveBeenLastCalledWith(true);
    expect(f.result).not.toHaveBeenCalled();
    f.reply({ id: 3, phase: 'decoding' });
    expect(f.ports.progress).toHaveBeenLastCalledWith('Finding object outline…');
  });

  it.each(['request', 'version', 'layerId', 'tool', 'gesture'] as const)(
    'rejects stale progress, failure and results after %s changes',
    (key) => {
      const f = smartSessionFixture();
      f.start();
      if (key === 'tool') f.context.tool = 'brush';
      else if (key === 'gesture') f.context.gesture = true;
      else f.context[key]++;
      f.reply({ id: 1, phase: 'encoding' });
      f.reply({ id: 1, error: 'obsolete' });
      f.reply({ id: 1, w: 64, h: 32, mask: new Uint8Array(64 * 32) });
      expect(f.ports.progress).toHaveBeenCalledExactlyOnceWith('Identifying object…');
      expect(f.ports.finish).not.toHaveBeenCalled();
      expect(f.result).not.toHaveBeenCalled();
    },
  );

  it('allows temporary smart-to-transform changes and makes explicit finish final', () => {
    const f = smartSessionFixture();
    f.start();
    f.context.tool = 'transform';
    f.reply({ id: 1, phase: 'encoding' });
    expect(f.ports.progress).toHaveBeenLastCalledWith('Analyzing image…');
    f.session.finish('Image changed. Select an object again.');
    f.reply({ id: 1, error: 'late failure' });
    expect(f.ports.finish).toHaveBeenCalledExactlyOnceWith('Image changed. Select an object again.');
    expect(f.timers.size).toBe(0);
  });
});
