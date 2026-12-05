import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SoundEngine } from './sound-engine.ts';
import { deferred, TestAudioContext } from './sound-engine-test-context.ts';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('Workshop audio lifecycle', () => {
  it('fades, suspends and closes without leaving timers or nodes', async () => {
    const context = new TestAudioContext();
    const sound = new SoundEngine(context.api());
    sound.setLevels({ master: 100, effects: 100, music: 100 });
    sound.wake();
    sound.setRunning(true);
    sound.setLoops([{ id: 'motor', kind: 'motor', speed: 1 }]);
    sound.play('victory');
    expect(context.active()).toHaveLength(6);
    sound.silence();
    sound.play('click');
    expect(context.suspends).toBe(0);
    await vi.advanceTimersByTimeAsync(60);
    expect(context.suspends).toBe(1);
    expect(context.active()).toHaveLength(0);
    sound.setLevels({ master: 100, effects: 100, music: 100 });
    expect(context.resumes).toBe(0);
    sound.dispose();
    sound.dispose();
    expect(context.closes).toBe(1);
    expect(context.gains.every((gain) => gain.connections.size === 0)).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('cancels pending suspension when a gesture arrives during the fade', async () => {
    const context = new TestAudioContext();
    const sound = new SoundEngine(context.api());
    sound.wake();
    sound.silence();
    await vi.advanceTimersByTimeAsync(20);
    sound.wake();
    await vi.advanceTimersByTimeAsync(100);
    expect(context.suspends).toBe(0);
    sound.play('click');
    expect(context.active()).toHaveLength(1);
    sound.dispose();
  });

  it('resumes after an older suspend promise settles', async () => {
    const context = new TestAudioContext();
    const pending = deferred();
    context.suspendAction = () =>
      pending.promise.then(() => {
        context.state = 'suspended';
      });
    const sound = new SoundEngine(context.api());
    sound.wake();
    sound.silence();
    await vi.advanceTimersByTimeAsync(60);
    sound.wake();
    pending.finish();
    await vi.advanceTimersByTimeAsync(1);
    expect(context.state).toBe('running');
    sound.play('click');
    expect(context.active()).toHaveLength(1);
    sound.dispose();
  });

  it('silences a late resume and tolerates rejected or throwing audio methods', async () => {
    const context = new TestAudioContext();
    context.state = 'suspended';
    const pending = deferred();
    context.resumeAction = () =>
      pending.promise.then(() => {
        context.state = 'running';
      });
    const sound = new SoundEngine(context.api());
    sound.wake();
    sound.silence();
    await vi.advanceTimersByTimeAsync(60);
    pending.finish();
    await vi.advanceTimersByTimeAsync(1);
    expect(context.state).toBe('suspended');
    context.resumeAction = () => Promise.reject(new Error('Gesture required'));
    expect(() => sound.wake()).not.toThrow();
    await vi.advanceTimersByTimeAsync(1);
    context.resumeAction = () => {
      throw new Error('Context unavailable');
    };
    expect(() => sound.wake()).not.toThrow();
    expect(context.active()).toHaveLength(0);
    sound.dispose();
  });
});
