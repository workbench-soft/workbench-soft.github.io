import { browserStorage } from './library-preferences.ts';
import { normalizeVolume, readVolume, saveVolume } from './sound-preferences.ts';

export class SoundEffects {
  enabled = false;
  volume = readVolume(browserStorage());
  private context?: AudioContext;
  private last = -1;
  private output?: GainNode;

  constructor() {
    try {
      this.enabled = localStorage.getItem('kinetic-sound') === 'on';
    } catch {
      /* Storage is optional. */
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    try {
      localStorage.setItem('kinetic-sound', this.enabled ? 'on' : 'off');
    } catch {
      /* Storage is optional. */
    }
    if (this.enabled) this.unlock();
    else if (this.output && this.context) this.output.gain.setValueAtTime(0, this.context.currentTime);
  }

  setVolume(value: number) {
    this.volume = normalizeVolume(value);
    saveVolume(browserStorage(), this.volume);
    if (this.enabled && this.output && this.context)
      this.output.gain.setValueAtTime((0.16 * this.volume) / 100, this.context.currentTime);
  }

  unlock() {
    if (!this.enabled || !('AudioContext' in window)) return;
    try {
      if (!this.context) {
        this.context = new AudioContext();
        this.output = this.context.createGain();
        this.output.connect(this.context.destination);
      }
      this.output?.gain.setValueAtTime((0.16 * this.volume) / 100, this.context.currentTime);
      if (this.context.state === 'suspended') void this.context.resume().catch(() => {});
    } catch {
      /* Audio must never prevent editing. */
    }
  }

  impact(level: number) {
    const ctx = this.context;
    if (
      !this.enabled ||
      !ctx ||
      ctx.state !== 'running' ||
      !Number.isFinite(level) ||
      level <= 0 ||
      ctx.currentTime - this.last < 0.08
    )
      return;
    this.last = ctx.currentTime;
    const amount = Math.min(1, level);
    this.tone(110 + amount * 130, 0.055 + amount * 0.08, amount * 0.7, 0, 'triangle');
  }

  victory() {
    if (!this.enabled) return;
    for (const [i, frequency] of [392, 494, 587, 784].entries()) this.tone(frequency, 0.24, 0.23, i * 0.09, 'sine');
  }

  private tone(frequency: number, duration: number, volume: number, delay: number, type: OscillatorType) {
    const ctx = this.context;
    if (!ctx || ctx.state !== 'running' || !this.output) return;
    const start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.002, volume), start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(gain);
    gain.connect(this.output);
    oscillator.start(start);
    oscillator.stop(start + duration);
    oscillator.addEventListener('ended', () => {
      oscillator.disconnect();
      gain.disconnect();
    });
  }
}
