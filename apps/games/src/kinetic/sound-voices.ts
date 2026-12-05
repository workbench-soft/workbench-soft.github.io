import { SoundVoice } from './sound-voice.ts';
import type { SoundTone } from './sound-synthesis.ts';

export const MAX_EFFECT_VOICES = 8;
type Entry = { voice: SoundVoice; priority: number };

export class SoundVoices {
  private readonly voices = new Set<Entry>();
  private readonly cooldowns = new Map<string, number>();

  constructor(
    private readonly context: AudioContext,
    private readonly output: GainNode,
  ) {}

  play(key: string, tones: SoundTone[], priority: number, cooldown: number) {
    const now = this.context.currentTime;
    if (now - (this.cooldowns.get(key) ?? -Infinity) < cooldown) return;
    this.cooldowns.delete(key);
    this.cooldowns.set(key, now);
    if (this.cooldowns.size > 64) this.cooldowns.delete(this.cooldowns.keys().next().value!);
    for (const tone of tones.slice(0, MAX_EFFECT_VOICES)) {
      if (this.voices.size >= MAX_EFFECT_VOICES) {
        const weakest = [...this.voices].toSorted((a, b) => a.priority - b.priority)[0];
        if (weakest.priority >= priority) continue;
        weakest.voice.dispose();
      }
      const entry = { priority } as Entry;
      try {
        entry.voice = new SoundVoice(this.context, this.output, tone, () => this.voices.delete(entry));
        this.voices.add(entry);
      } catch {
        /* Audio resource limits leave the editor usable. */
      }
    }
  }

  stop() {
    this.cooldowns.clear();
    for (const { voice } of this.voices) voice.stop();
  }

  dispose() {
    for (const { voice } of this.voices) voice.dispose();
    this.cooldowns.clear();
  }
}
