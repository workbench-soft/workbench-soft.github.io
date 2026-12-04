import type { MachineSoundLoop } from '../shared/machine-sound-types.ts';
import { loopTone } from './sound-synthesis.ts';
import { SoundVoice } from './sound-voice.ts';

export const MAX_DEVICE_VOICES = 4;

export class SoundLoops {
  private desired: MachineSoundLoop[] = [];
  private active = false;
  private readonly voices = new Map<string, { kind: MachineSoundLoop['kind']; voice: SoundVoice }>();
  private readonly retiring = new Set<SoundVoice>();

  constructor(
    private readonly context: AudioContext,
    private readonly output: GainNode,
  ) {}

  set(values: MachineSoundLoop[]) {
    this.desired = values
      .slice(0, MAX_DEVICE_VOICES)
      .filter((value) => typeof value.id === 'string' && loopTone(value));
  }

  sync(active: boolean) {
    this.active = active;
    const desired = new Map((active ? this.desired : []).map((value) => [value.id, value]));
    for (const [id, entry] of this.voices) {
      if (desired.get(id)?.kind === entry.kind) continue;
      this.voices.delete(id);
      this.retiring.add(entry.voice);
      entry.voice.stop();
    }
    for (const [id, value] of desired) {
      const tone = loopTone(value)!;
      const existing = this.voices.get(id);
      if (existing) {
        existing.voice.tune(tone);
        continue;
      }
      if (this.voices.size + this.retiring.size >= MAX_DEVICE_VOICES) continue;
      try {
        let voice: SoundVoice | undefined;
        voice = new SoundVoice(this.context, this.output, tone, () => {
          if (!voice) return;
          if (this.voices.get(id)?.voice === voice) this.voices.delete(id);
          this.retiring.delete(voice);
          if (this.active) this.sync(true);
        });
        this.voices.set(id, { kind: value.kind, voice });
      } catch {
        /* Devices remain visible if audio allocation fails. */
      }
    }
  }

  clear() {
    this.desired = [];
    this.sync(false);
  }

  dispose() {
    this.active = false;
    this.desired = [];
    for (const { voice } of this.voices.values()) voice.dispose();
    for (const voice of this.retiring) voice.dispose();
  }
}
