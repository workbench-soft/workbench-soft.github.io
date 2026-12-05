import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SoundEngine } from './sound-engine.ts';
import { deferred, TestAudioContext } from './sound-engine-test-context.ts';
import type { SoundEngineState } from './sound-engine-state.ts';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('clears interrupted sources and resumes scene audio only after a fresh frame', () => {
  const context = new TestAudioContext();
  const state = vi.fn<(value: SoundEngineState) => void>();
  const sound = new SoundEngine(context.api(), state);
  expect(state).not.toHaveBeenCalled();
  sound.setLevels({ master: 100, effects: 100, music: 100 });
  sound.wake();
  sound.setRunning(true);
  sound.setLoops([{ id: 'old', kind: 'motor', speed: 1 }]);
  sound.play('victory');
  expect(context.active()).toHaveLength(6);
  context.setState('interrupted');
  expect(context.active()).toHaveLength(0);
  expect(vi.getTimerCount()).toBe(0);
  sound.setLoops([{ id: 'stale', kind: 'fan', speed: 1 }]);
  context.setState('running');
  sound.setRunning(true);
  sound.wake();
  expect(context.active()).toHaveLength(0);
  sound.setLoops([{ id: 'fresh', kind: 'wheel', speed: 0.5 }]);
  expect(context.active()).toHaveLength(2);
  expect(state.mock.calls.map(([value]) => value)).toEqual(['running', 'interrupted', 'running']);
  sound.dispose();
});

it('reports failed resume, permits explicit retry and reports external closure once', async () => {
  const context = new TestAudioContext();
  context.state = 'suspended';
  context.resumeAction = () => Promise.reject(new Error('Gesture required'));
  const state = vi.fn<(value: SoundEngineState) => void>();
  const sound = new SoundEngine(context.api(), state);
  sound.wake();
  await vi.advanceTimersByTimeAsync(1);
  expect(state).toHaveBeenLastCalledWith('failed');
  expect(context.active()).toHaveLength(0);
  context.resumeAction = undefined;
  sound.wake();
  await vi.advanceTimersByTimeAsync(1);
  expect(state).toHaveBeenLastCalledWith('running');
  sound.play('preview');
  expect(context.active()).toHaveLength(1);
  context.setState('closed');
  sound.wake();
  expect(context.active()).toHaveLength(0);
  expect(state.mock.calls.map(([value]) => value)).toEqual(['failed', 'running', 'closed']);
  sound.dispose();
  expect(context.listeners.size).toBe(0);
});

it('does not suspend initial activation and removes listeners before a late resume settles', async () => {
  const context = new TestAudioContext();
  context.state = 'suspended';
  const state = vi.fn<(value: SoundEngineState) => void>();
  const sound = new SoundEngine(context.api(), state);
  context.setState('running');
  expect(context.suspends).toBe(0);
  expect(context.active()).toHaveLength(0);
  context.setState('suspended');
  const pending = deferred();
  context.resumeAction = () => pending.promise.then(() => context.setState('running'));
  sound.wake();
  sound.dispose();
  const notifications = state.mock.calls.length;
  pending.finish();
  await vi.advanceTimersByTimeAsync(1);
  expect(state).toHaveBeenCalledTimes(notifications);
  expect(context.listeners.size).toBe(0);
  expect(context.closes).toBe(1);
  expect(context.active()).toHaveLength(0);
  expect(vi.getTimerCount()).toBe(0);
});
