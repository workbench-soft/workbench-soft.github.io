import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SoundEngine } from './sound-engine.ts';
import { TestAudioContext } from './sound-engine-test-context.ts';
import type { TestGain } from './sound-engine-test-nodes.ts';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('Device and music audio', () => {
  it('keeps device replacements within the voice budget, including fading sources', () => {
    const context = new TestAudioContext();
    const sound = new SoundEngine(context.api());
    sound.wake();
    sound.setRunning(true);
    const loops = Array.from({ length: 30 }, (_, i) => ({ id: String(i), kind: 'motor' as const, speed: 1 }));
    sound.setLoops(loops);
    expect(context.active()).toHaveLength(4);
    sound.setLoops(loops.map((value) => ({ ...value, speed: 0.5 })));
    expect(context.oscillators).toHaveLength(4);
    sound.setLoops(loops.slice(4));
    expect(context.active()).toHaveLength(4);
    vi.advanceTimersByTime(50);
    expect(context.active()).toHaveLength(4);
    sound.setRunning(false);
    vi.advanceTimersByTime(50);
    expect(context.active()).toHaveLength(0);
    sound.setRunning(true);
    expect(context.active()).toHaveLength(0);
    sound.dispose();
  });

  it('has bounded worst-case gain and stops both scene channels on pause', () => {
    const context = new TestAudioContext();
    const sound = new SoundEngine(context.api());
    sound.setLevels({ master: 100, effects: 100, music: 100 });
    sound.wake();
    sound.setRunning(true);
    sound.setLoops(Array.from({ length: 4 }, (_, i) => ({ id: String(i), kind: 'fan', speed: 1 })));
    context.advance(1.2);
    vi.advanceTimersByTime(1200);
    for (let i = 0; i < 8; i++) sound.impact({ id: String(i), material: 'metal', level: 1 });
    expect(context.active()).toHaveLength(14);
    const peaks = context.active().map((voice) => Math.max(...([...voice.connections][0] as TestGain).gain.values));
    expect(peaks.reduce((sum, value) => sum + value, 0) * context.gains[0].gain.value).toBeCloseTo(0.352);
    sound.setRunning(false);
    context.advance(0.3);
    vi.advanceTimersByTime(300);
    expect(context.active()).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
    sound.play('victory');
    expect(context.active()).toHaveLength(4);
    sound.dispose();
  });

  it('does not schedule music at zero and does not resurrect old loops after mute', () => {
    const context = new TestAudioContext();
    const sound = new SoundEngine(context.api());
    sound.wake();
    sound.setRunning(true);
    expect(vi.getTimerCount()).toBe(0);
    sound.setLoops([{ id: 'hamster', kind: 'hamster', speed: 1 }]);
    sound.silence();
    vi.advanceTimersByTime(60);
    sound.wake();
    sound.setRunning(false);
    expect(context.active()).toHaveLength(0);
    sound.setLevels({ master: 100, effects: 0, music: 100 });
    sound.setRunning(true);
    expect(context.active()).toHaveLength(1);
    const gain = [...context.active()[0].connections][0] as TestGain;
    expect(gain.connections.has(context.gains[2])).toBe(true);
    sound.setLevels({ master: 0, effects: 100, music: 100 });
    vi.advanceTimersByTime(60);
    expect(context.active()).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
    sound.dispose();
  });
});
