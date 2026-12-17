import { scheduleTrack } from './soundtrack-mix.ts';

type Track = ReturnType<typeof scheduleTrack>;

export class SoundtrackTracks {
  private current?: Track;
  private readonly active = new Set<Track>();

  constructor(private readonly onPlaying: (playing: boolean) => void) {}

  get playing() {
    return this.current !== undefined;
  }

  needsNext(now: number) {
    return !this.current || this.current.end - now <= 20;
  }

  schedule(context: AudioContext, output: GainNode, buffer: AudioBuffer) {
    const previous = this.current;
    const at = Math.max(context.currentTime + 0.03, previous ? previous.end - previous.fade : 0);
    const track = scheduleTrack(context, output, buffer, at, () => {
      this.active.delete(track);
      if (this.current === track) {
        this.current = undefined;
        this.onPlaying(false);
      }
    });
    this.active.add(track);
    this.current = track;
    if (!previous) this.onPlaying(true);
  }

  fadeOut() {
    const playing = this.playing;
    this.current = undefined;
    for (const track of this.active) track.fadeOut();
    this.active.clear();
    if (playing) this.onPlaying(false);
  }
}
