import { SoundVoice } from './sound-voice.ts';

export const MAX_MUSIC_VOICES = 2;
// Original workshop phrase, synthesized locally without sampled recordings.
const phrase = [220, 261.626, 329.628, 293.665, 246.942, 329.628, 261.626, 196];

export class SoundScore {
  private timer?: ReturnType<typeof setTimeout>;
  private active = false;
  private note = 0;
  private readonly voices = new Set<SoundVoice>();

  constructor(
    private readonly context: AudioContext,
    private readonly output: GainNode,
  ) {}

  sync(active: boolean) {
    if (this.active === active) return;
    this.active = active;
    if (active) this.tick();
    else {
      clearTimeout(this.timer);
      this.timer = undefined;
      this.note = 0;
      for (const voice of this.voices) voice.stop();
    }
  }

  private tick() {
    if (!this.active) return;
    if (this.context.state !== 'running') {
      this.sync(false);
      return;
    }
    if (this.voices.size < MAX_MUSIC_VOICES) {
      try {
        let voice: SoundVoice | undefined;
        voice = new SoundVoice(
          this.context,
          this.output,
          {
            frequency: phrase[this.note++ % phrase.length],
            duration: 1.6,
            gain: 0.06,
            type: 'sine',
          },
          () => {
            if (voice) this.voices.delete(voice);
          },
        );
        this.voices.add(voice);
      } catch {
        /* The optional phrase does not block the game. */
      }
    }
    this.timer = setTimeout(() => this.tick(), 1200);
  }

  dispose() {
    this.active = false;
    clearTimeout(this.timer);
    this.timer = undefined;
    this.note = 0;
    for (const voice of this.voices) voice.dispose();
  }
}
