import type { SoundTone } from './sound-synthesis.ts';

import { afterFade, SOUND_FADE } from './sound-fade.ts';

export { SOUND_FADE };
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

export class SoundVoice {
  private oscillator?: OscillatorNode;
  private gain?: GainNode;
  private cancelFade?: () => void;
  private disposed = false;
  private frequency = 0;
  private level = 0;

  constructor(
    private readonly context: AudioContext,
    output: GainNode,
    tone: SoundTone,
    private readonly ended: () => void,
  ) {
    try {
      const oscillator = (this.oscillator = context.createOscillator());
      const gain = (this.gain = context.createGain());
      gain.gain.value = 0;
      const start = context.currentTime + clamp(tone.delay ?? 0, 0, 0.4);
      const duration = tone.duration === undefined ? undefined : clamp(tone.duration, 0.02, 2);
      oscillator.type = tone.type;
      this.frequency = clamp(tone.frequency, 20, 8000);
      this.level = clamp(tone.gain, 0, 0.22);
      oscillator.frequency.setValueAtTime(this.frequency, start);
      if (tone.endFrequency !== undefined && duration)
        oscillator.frequency.exponentialRampToValueAtTime(clamp(tone.endFrequency, 20, 8000), start + duration);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(this.level, start + 0.008);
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
    const frequency = clamp(tone.frequency, 20, 8000),
      level = clamp(tone.gain, 0, 0.22);
    if (frequency !== this.frequency)
      this.oscillator.frequency.setTargetAtTime(frequency, this.context.currentTime, 0.025);
    if (level !== this.level) this.gain.gain.setTargetAtTime(level, this.context.currentTime, 0.025);
    this.frequency = frequency;
    this.level = level;
  }

  stop() {
    if (this.disposed || this.cancelFade || !this.oscillator || !this.gain) return;
    const now = this.context.currentTime;
    const current = Math.max(0, this.gain.gain.value);
    this.gain.gain.cancelScheduledValues(now);
    this.gain.gain.setValueAtTime(current, now);
    this.gain.gain.linearRampToValueAtTime(0, now + SOUND_FADE);
    try {
      this.oscillator.stop(now + SOUND_FADE);
    } catch {
      /* A closed source is already silent. */
    }
    this.cancelFade = afterFade(this.context, 'disconnect', () => this.dispose());
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.cancelFade?.();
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
