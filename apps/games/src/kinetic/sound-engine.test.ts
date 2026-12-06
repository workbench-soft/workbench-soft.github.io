import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SoundEngine } from './sound-engine.ts';
import { TestAudioContext } from './sound-engine-test-context.ts';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
const impact = (id: string) => ({ id, material: 'metal' as const, level: 1 });

describe('Bounded workshop audio', () => {
  it('stays silent until wake, then limits contacts and preserves victory priority', () => {
    const context = new TestAudioContext();
    const sound = new SoundEngine(context.api());
    sound.setRunning(true);
    sound.impact(impact('first'));
    sound.play('click');
    expect(context.active()).toHaveLength(0);
    sound.wake();
    for (let i = 0; i < 30; i++) sound.impact(impact(String(i)));
    expect(context.active()).toHaveLength(8);
    sound.play('victory');
    expect(context.active()).toHaveLength(8);
    expect(context.active().filter((voice) => voice.frequency.values[0] >= 392)).toHaveLength(8);
    expect(context.active().filter((voice) => voice.type === 'sine')).toHaveLength(4);
    sound.dispose();
    expect(context.active()).toHaveLength(0);
    expect(context.gains.every((gain) => gain.connections.size === 0)).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('suppresses repeated contacts and signal chatter while allowing fresh events', () => {
    const context = new TestAudioContext();
    const sound = new SoundEngine(context.api());
    sound.wake();
    sound.setRunning(true);
    sound.impact(impact('ball'));
    sound.impact(impact('ball'));
    sound.play('signal');
    sound.play('signal');
    expect(context.oscillators).toHaveLength(2);
    context.advance(0.11);
    sound.impact(impact('ball'));
    expect(context.oscillators).toHaveLength(3);
    sound.setRunning(false);
    sound.impact(impact('other'));
    sound.play('signal');
    expect(context.oscillators).toHaveLength(3);
    sound.play('click');
    expect(context.oscillators).toHaveLength(4);
    sound.dispose();
  });

  it('stops a muted channel and recovers when oscillator allocation fails', () => {
    const context = new TestAudioContext();
    const sound = new SoundEngine(context.api());
    sound.wake();
    sound.setRunning(true);
    sound.impact(impact('ball'));
    sound.setLevels({ master: 100, effects: 0, music: 0 });
    vi.advanceTimersByTime(60);
    expect(context.active()).toHaveLength(0);
    sound.impact(impact('second'));
    expect(context.oscillators).toHaveLength(1);
    sound.setLevels({ master: 100, effects: 100, music: 0 });
    context.failGain = true;
    expect(() => sound.impact(impact('third'))).not.toThrow();
    expect(context.active()).toHaveLength(0);
    context.failGain = false;
    sound.impact(impact('fourth'));
    expect(context.active()).toHaveLength(1);
    sound.dispose();
  });
});
