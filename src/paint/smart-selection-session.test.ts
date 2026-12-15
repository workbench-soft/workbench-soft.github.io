import { describe, expect, it } from 'vitest';
import { smartSessionFixture } from './smart-selection-fixture';

describe('Paint smart selection session', () => {
  it('transfers the full capped source once and reuses it for later prompts', () => {
    const f = smartSessionFixture();
    const point = { x: 1999, y: 999 };
    f.session.start(point, 2000, 1000, 'ai', f.result);
    const rgba = f.ports.pixels.mock.results[0].value;
    expect(f.ports.pixels).toHaveBeenCalledWith(1024, 512);
    expect(f.workers[0].postMessage).toHaveBeenCalledWith(
      { id: 1, key: '7:2', w: 1024, h: 512, x: 1023, y: 511, method: 'ai', rgba },
      [rgba.buffer],
    );
    f.reply({ id: 1, w: 1024, h: 512, mask: new Uint8Array(1024 * 512) });
    f.session.start(point, 2000, 1000, 'ai', f.result);
    expect(f.ports.worker).toHaveBeenCalledOnce();
    expect(f.ports.pixels).toHaveBeenCalledOnce();
    expect(f.workers[0].postMessage).toHaveBeenLastCalledWith({
      id: 2,
      key: '7:2',
      w: 1024,
      h: 512,
      x: 1023,
      y: 511,
      method: 'ai',
    });
    f.context.version++;
    f.start();
    f.context.layerId++;
    f.start();
    expect(f.ports.pixels).toHaveBeenCalledTimes(3);
  });

  it('releases an unreadable worker reply and clears its own timeout', () => {
    const f = smartSessionFixture();
    f.start();
    f.workers[0].onmessageerror!();
    expect(f.timers.size).toBe(0);
    expect(f.workers[0].terminate).toHaveBeenCalledOnce();
    expect(f.ports.finish).toHaveBeenLastCalledWith('Recognition failed. Retry or use Magic Wand.');
    expect(f.ports.say).toHaveBeenLastCalledWith(
      expect.stringContaining('Could not read the recognition result. You can retry or use Magic Wand.'),
    );
    expect(f.ports.pending.mock.calls).toEqual([[true], [false]]);
  });

  it('ignores a delayed deserialization error from a superseded worker', () => {
    const f = smartSessionFixture();
    f.start();
    const staleError = f.workers[0].onmessageerror!;
    f.start();
    expect(f.workers).toHaveLength(2);
    expect(f.workers[0].terminate).toHaveBeenCalledOnce();
    expect(f.timers.size).toBe(1);
    staleError();
    expect(f.workers[1].terminate).not.toHaveBeenCalled();
    expect(f.timers.size).toBe(1);
    f.reply({ id: 2, w: 64, h: 32, mask: new Uint8Array(64 * 32) });
    expect(f.result).toHaveBeenCalledOnce();
    expect(f.ports.finish).toHaveBeenLastCalledWith('Object selected.');
  });

  it('completes once, clears its timer and rejects subsequent progress or results', () => {
    const f = smartSessionFixture();
    f.start();
    const coverage = new Uint8Array(64 * 32).fill(255);
    f.reply({ id: 1, phase: 'encoding' });
    expect(f.ports.progress).toHaveBeenLastCalledWith('Analyzing image…');
    f.reply({ id: 1, w: 64, h: 32, mask: coverage, fallback: true });
    expect(f.result).toHaveBeenCalledWith(coverage, 64, 32, true);
    expect(f.ports.finish).toHaveBeenLastCalledWith('Object selected.');
    expect(f.ports.pending.mock.calls).toEqual([[true], [false]]);
    expect(f.timers.size).toBe(0);
    const progressCount = f.ports.progress.mock.calls.length;
    f.reply({ id: 1, phase: 'loading' });
    f.reply({ id: 1, w: 64, h: 32, mask: coverage });
    expect(f.result).toHaveBeenCalledOnce();
    expect(f.ports.progress).toHaveBeenCalledTimes(progressCount);
  });

  it('retains the worker but resends pixels after a reported recognition error', () => {
    const f = smartSessionFixture();
    f.start();
    f.reply({ id: 1, error: 'model unavailable' });
    expect(f.ports.finish).toHaveBeenLastCalledWith('Recognition failed. Try again.');
    expect(f.workers[0].terminate).not.toHaveBeenCalled();
    f.start();
    expect(f.ports.worker).toHaveBeenCalledOnce();
    expect(f.ports.pixels).toHaveBeenCalledTimes(2);
  });

  it('terminates invalid-mask workers and retries with fresh image data', () => {
    const f = smartSessionFixture();
    f.start();
    f.reply({ id: 1, w: 64, h: 32, mask: new Uint8Array(1) });
    expect(f.result).not.toHaveBeenCalled();
    expect(f.workers[0].terminate).toHaveBeenCalledOnce();
    expect(f.ports.say).toHaveBeenLastCalledWith(expect.stringContaining('Unexpected mask size.'));
    f.start();
    expect(f.workers).toHaveLength(2);
    expect(f.ports.pixels).toHaveBeenCalledTimes(2);
  });

  it('uses the AI timeout and releases resources after startup or transfer failures', () => {
    const f = smartSessionFixture();
    f.ports.worker.mockImplementationOnce(() => {
      throw Error('worker blocked');
    });
    f.start();
    expect(f.ports.pending).toHaveBeenLastCalledWith(false);
    expect(f.ports.say).toHaveBeenLastCalledWith(expect.stringContaining('worker blocked'));
    f.ports.pixels.mockImplementationOnce(() => {
      throw Error('read failed');
    });
    f.start();
    expect(f.workers[0].terminate).toHaveBeenCalledOnce();
    expect(f.timers.size).toBe(0);
    f.session.start({ x: 1, y: 1 }, 4, 4, 'ai', f.result);
    expect(f.ports.schedule).toHaveBeenLastCalledWith(expect.any(Function), 180000);
    [...f.timers.values()][0]();
    expect(f.workers[1].terminate).toHaveBeenCalledOnce();
    expect(f.ports.say).toHaveBeenLastCalledWith(expect.stringContaining('Recognition timed out.'));
  });
});
