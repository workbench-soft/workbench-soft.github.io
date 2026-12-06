import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SoundEngine } from './sound-engine.ts';
import { TestAudioContext } from './sound-engine-test-context.ts';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});
const levels = { master: 100, effects: 100, music: 0 };
const devices = () => Array.from({ length: 4 }, (_, i) => ({ id: String(i), kind: 'motor' as const, speed: 0.4 }));
const operations = (context: TestAudioContext) =>
  [...context.gains.map((node) => node.gain), ...context.oscillators.map((node) => node.frequency)].reduce(
    (count, parameter) => count + parameter.operations.length,
    0,
  );

it('adds zero parameter writes, nodes or timers across 1,500 unchanged frames', () => {
  const context = new TestAudioContext();
  const sound = new SoundEngine(context.api());
  sound.wake();
  sound.setRunning(true);
  sound.setLoops(devices());
  const before = operations(context);
  const timers = vi.spyOn(globalThis, 'setTimeout');
  for (let frame = 0; frame < 1500; frame++) {
    context.advance(1 / 15);
    sound.setLevels({ ...levels });
    sound.setRunning(true);
    sound.wake();
    sound.setLoops(devices());
  }
  expect(operations(context) - before).toBe(0);
  expect(context.oscillators).toHaveLength(4);
  expect(context.gains).toHaveLength(7);
  expect(context.resumes).toBe(0);
  expect(timers).not.toHaveBeenCalled();
  sound.dispose();
});

it('updates only changed voice targets and the changed output bus', () => {
  const context = new TestAudioContext();
  const sound = new SoundEngine(context.api());
  sound.wake();
  sound.setRunning(true);
  const loops = devices();
  sound.setLoops(loops);
  let before = operations(context);
  loops[1].speed = 0.8;
  sound.setLoops(loops);
  expect(operations(context) - before).toBe(2);
  before = operations(context);
  sound.setLevels({ ...levels, effects: 50 });
  expect(operations(context) - before).toBe(3);
  expect(context.gains[1].gain.value).toBe(0.5);
  expect(context.oscillators).toHaveLength(4);
  sound.dispose();
});

it('suspends once and schedules nothing for 150 subsequent silent frames', async () => {
  const context = new TestAudioContext();
  const sound = new SoundEngine(context.api());
  sound.wake();
  sound.silence();
  await vi.advanceTimersByTimeAsync(60);
  const timers = vi.spyOn(globalThis, 'setTimeout');
  const before = operations(context);
  for (let frame = 0; frame < 150; frame++) {
    sound.silence();
    vi.advanceTimersByTime(1000 / 15);
  }
  expect(context.state).toBe('suspended');
  expect(context.suspends).toBe(1);
  expect(operations(context) - before).toBe(0);
  expect(timers).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
  sound.dispose();
});
