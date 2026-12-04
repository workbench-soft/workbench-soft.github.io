import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SoundEngine } from './sound-engine.ts';
import { TestAudioContext } from './sound-engine-test-context.ts';
import type { TestGain } from './sound-engine-test-nodes.ts';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

it('previews a quiet rising cue while paused with an independent victory cooldown', () => {
  const context = new TestAudioContext();
  const sound = new SoundEngine(context.api());
  sound.wake();
  sound.play('preview');
  sound.play('preview');
  expect(context.active()).toHaveLength(1);
  const preview = context.active()[0];
  const gain = [...preview.connections][0] as TestGain;
  expect(preview.frequency.values).toEqual([520, 780]);
  expect(Math.max(...gain.gain.values)).toBe(0.1);
  sound.play('victory');
  expect(context.active()).toHaveLength(5);
  context.advance(0.21);
  sound.play('preview');
  sound.play('victory');
  expect(context.oscillators).toHaveLength(6);
  sound.setLevels({ master: 100, effects: 0, music: 100 });
  vi.advanceTimersByTime(60);
  sound.play('preview');
  expect(context.active()).toHaveLength(0);
  expect(vi.getTimerCount()).toBe(0);
  sound.dispose();
});

it.each(['master', 'effects'] as const)('discards device snapshots when %s is zero', (channel) => {
  const context = new TestAudioContext();
  const sound = new SoundEngine(context.api());
  const levels = { master: 100, effects: 100, music: 0 };
  sound.wake();
  sound.setRunning(true);
  sound.setLoops([{ id: 'old', kind: 'motor', speed: 1 }]);
  sound.setLevels({ ...levels, [channel]: 0 });
  sound.setLoops([{ id: 'muted', kind: 'fan', speed: 1 }]);
  vi.advanceTimersByTime(60);
  sound.setLevels(levels);
  expect(context.active()).toHaveLength(0);
  sound.setLoops([{ id: 'new', kind: 'wheel', speed: 1 }]);
  expect(context.active()).toHaveLength(1);
  expect(context.active()[0].type).toBe('sine');
  sound.dispose();
});

it('accepts a fresh empty frame for music-only recovery', () => {
  const context = new TestAudioContext();
  const sound = new SoundEngine(context.api());
  sound.setLevels({ master: 100, effects: 0, music: 100 });
  sound.wake();
  sound.setRunning(true);
  expect(context.active()).toHaveLength(1);
  context.setState('interrupted');
  context.setState('running');
  sound.setRunning(true);
  expect(context.active()).toHaveLength(0);
  expect(vi.getTimerCount()).toBe(0);
  sound.setLoops([]);
  expect(context.active()).toHaveLength(1);
  sound.dispose();
});
