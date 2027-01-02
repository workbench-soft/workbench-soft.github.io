import { afterEach, expect, it, vi } from 'vitest';
import { SoundEngine } from './sound-engine.ts';
import { TestAudioContext } from './sound-engine-test-context.ts';

afterEach(() => vi.useRealTimers());

function fading() {
  vi.useFakeTimers();
  const context = Object.assign(new TestAudioContext(), { sampleRate: 48000 });
  const engine = new SoundEngine(context.api());
  engine.wake();
  engine.play('click');
  engine.silence();
  return { context, engine };
}

it('lets the audio thread render the stop before disconnecting and suspending', async () => {
  const { context, engine } = fading();
  context.advance(0.02);
  await vi.advanceTimersByTimeAsync(80);
  expect(context.suspends).toBe(0);
  expect(context.active()).toHaveLength(1);
  context.advance(0.06);
  await vi.advanceTimersByTimeAsync(20);
  expect(context.suspends).toBe(1);
  expect(context.active()).toHaveLength(0);
  engine.dispose();
});

it('bounds cleanup if the audio clock stalls', async () => {
  const { context, engine } = fading();
  await vi.advanceTimersByTimeAsync(500);
  expect(context.suspends).toBe(1);
  expect(context.active()).toHaveLength(0);
  expect(vi.getTimerCount()).toBe(0);
  engine.dispose();
});

it('waits for ended even when the audio clock already passed the stop', async () => {
  const { context, engine } = fading();
  context.currentTime = 0.2;
  await vi.advanceTimersByTimeAsync(120);
  expect(context.active()).toHaveLength(1);
  expect(context.suspends).toBe(0);
  context.advance(0);
  await vi.advanceTimersByTimeAsync(20);
  expect(context.suspends).toBe(1);
  engine.dispose();
});

it('lets a buffered device resume after its first output block stalls', async () => {
  const { context, engine } = fading();
  Object.assign(context, { baseLatency: 0.012 });
  context.advance(0.01);
  await vi.advanceTimersByTimeAsync(1600);
  expect(context.suspends).toBe(0);
  expect(context.active()).toHaveLength(1);
  context.advance(0.08);
  await vi.advanceTimersByTimeAsync(120);
  expect(context.suspends).toBe(1);
  expect(context.active()).toHaveLength(0);
  engine.dispose();
});
