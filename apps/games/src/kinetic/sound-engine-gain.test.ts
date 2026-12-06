import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SoundEngine } from './sound-engine.ts';
import { TestAudioContext } from './sound-engine-test-context.ts';
import { TestAudioParam } from './sound-engine-test-nodes.ts';

beforeEach(() => {
  vi.useFakeTimers();
  const cancel = TestAudioParam.prototype.cancelScheduledValues;
  vi.spyOn(TestAudioParam.prototype, 'cancelScheduledValues').mockImplementation(function (this: TestAudioParam) {
    cancel.call(this);
    // Firefox can restore a gain's default when its initial value event is cancelled.
    this.value = 1;
    return this;
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('starts master and optional music ramps at their silent values before immediate effects', () => {
  const context = new TestAudioContext();
  const sound = new SoundEngine(context.api());
  sound.setLevels({ master: 100, effects: 100, music: 100 });
  sound.wake();
  sound.setRunning(true);
  for (let id = 0; id < 8; id++) sound.impact({ id: String(id), material: 'metal', level: 1 });
  expect(context.active()).toHaveLength(9);
  expect(context.gains[0].gain.values).toEqual([0, 0.16]);
  expect(context.gains[2].gain.values).toEqual([0, 1]);
  sound.dispose();
});

it('captures a quiet bus before cancellation when its volume changes', () => {
  const context = new TestAudioContext();
  const sound = new SoundEngine(context.api());
  sound.wake();
  sound.setLevels({ master: 100, effects: 25, music: 0 });
  context.gains[1].gain.value = 0.3;
  sound.setLevels({ master: 100, effects: 50, music: 0 });
  expect(context.gains[1].gain.values.slice(-2)).toEqual([0.3, 0.5]);
  sound.dispose();
});

it('fades a device from its current level without a reset-to-default spike', () => {
  const context = new TestAudioContext();
  const sound = new SoundEngine(context.api());
  sound.wake();
  sound.setRunning(true);
  sound.setLoops([{ id: 'fan', kind: 'fan', speed: 1 }]);
  const gain = context.gains[3].gain;
  gain.value = 0.037;
  sound.setRunning(false);
  expect(gain.values.slice(-2)).toEqual([0.037, 0]);
  vi.advanceTimersByTime(60);
  expect(context.active()).toHaveLength(0);
  expect(vi.getTimerCount()).toBe(0);
  sound.dispose();
});

it('stays silent when a voice is stopped before its first rendering quantum', () => {
  for (const method of ['setValueAtTime', 'linearRampToValueAtTime'] as const) {
    const schedule = TestAudioParam.prototype[method];
    vi.spyOn(TestAudioParam.prototype, method).mockImplementation(function (this: TestAudioParam, value: number) {
      const intrinsic = this.value;
      schedule.call(this, value);
      this.value = intrinsic;
      return this;
    });
  }
  const context = new TestAudioContext();
  const sound = new SoundEngine(context.api());
  sound.wake();
  sound.setRunning(true);
  sound.setLoops([{ id: 'motor', kind: 'motor', speed: 1 }]);
  sound.setRunning(false);
  expect(context.gains[3].gain.values.slice(-2)).toEqual([0, 0]);
  sound.dispose();
});
