import type { SoundTone } from './sound-synthesis.ts';

export const SOUND_FADE = 0.04;
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

export class SoundVoice {
  private oscillator?: OscillatorNode;
  private gain?: GainNode;
  private timer?: ReturnType<typeof setTimeout>;
  private disposed = false;

  constructor(
    private readonly context: AudioContext,
    output: GainNode,
    tone: SoundTone,
    private readonly ended: () => void,
  ) {
    try {
      const oscillator = (this.oscillator = context.createOscillator());
      const gain = (this.gain = context.createGain());
      const start = context.currentTime + clamp(tone.delay ?? 0, 0, 0.4);
      const duration = tone.duration === undefined ? undefined : clamp(tone.duration, 0.02, 2);
      oscillator.type = tone.type;
      oscillator.frequency.setValueAtTime(clamp(tone.frequency, 20, 8000), start);
      if (tone.endFrequency !== undefined && duration)
        oscillator.frequency.exponentialRampToValueAtTime(clamp(tone.endFrequency, 20, 8000), start + duration);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(clamp(tone.gain, 0, 0.22), start + 0.008);
      if (duration) gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(output);
      oscillator.addEventListener('ended', () => this.dispose(), { once: true });
      oscillator.start(start);
      if (duration) oscillator.stop(start + duration);
    } catch (error) {
      this.dispose();
      throw error;
    }
  }

  tune(tone: SoundTone) {
    if (this.disposed || !this.oscillator || !this.gain) return;
    this.oscillator.frequency.setTargetAtTime(clamp(tone.frequency, 20, 8000), this.context.currentTime, 0.025);
    this.gain.gain.setTargetAtTime(clamp(tone.gain, 0, 0.22), this.context.currentTime, 0.025);
  }

  stop() {
    if (this.disposed || this.timer || !this.oscillator || !this.gain) return;
    const now = this.context.currentTime;
    this.gain.gain.cancelScheduledValues(now);
    this.gain.gain.setValueAtTime(Math.max(0, this.gain.gain.value), now);
    this.gain.gain.linearRampToValueAtTime(0, now + SOUND_FADE);
    try {
      this.oscillator.stop(now + SOUND_FADE);
    } catch {
      /* A closed source is already silent. */
    }
    this.timer = setTimeout(() => this.dispose(), SOUND_FADE * 1000 + 10);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    clearTimeout(this.timer);
    try {
      this.oscillator?.stop();
    } catch {
      /* A source may already have ended. */
    }
    this.oscillator?.disconnect();
    this.gain?.disconnect();
    this.ended();
  }
}
