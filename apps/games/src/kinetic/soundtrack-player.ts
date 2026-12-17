import type { SoundtrackMode } from './soundtrack-manifest.ts';
import { CONTROL_FADE, SoundtrackMix } from './soundtrack-mix.ts';
import { SoundtrackQueue } from './soundtrack-queue.ts';
import { SoundtrackTracks } from './soundtrack-tracks.ts';
import { closeSoundContext } from './sound-runtime.ts';

export class SoundtrackPlayer {
  private mix?: SoundtrackMix;
  private pending = false;
  private queue: SoundtrackQueue;
  private readonly tracks: SoundtrackTracks;
  private volume = 0;
  private foreground = true;
  private leaving = false;
  private clock?: ReturnType<typeof setInterval>;

  constructor(mode: SoundtrackMode, onPlaying: (playing: boolean) => void) {
    this.queue = new SoundtrackQueue(mode);
    this.tracks = new SoundtrackTracks(onPlaying);
  }

  setMode(mode: SoundtrackMode) {
    if (mode === this.queue.mode || this.queue.request.signal.aborted) return;
    this.queue.request.abort();
    this.queue = new SoundtrackQueue(mode);
    this.pending = false;
    this.tracks.fadeOut();
    this.pump();
  }

  unlock() {
    if (!this.volume || !this.foreground || this.leaving || this.queue.request.signal.aborted) return;
    try {
      this.mix ??= new SoundtrackMix();
      const ready = () => this.pump();
      void this.mix.context.resume().then(ready, () => {});
    } catch {
      // A browser that blocks Web Audio can still run the game.
    }
  }

  setVolume(volume: number) {
    if (volume === this.volume) return;
    this.volume = volume;
    this.sync();
  }

  visible(foreground: boolean, restored = false) {
    if (restored) this.leaving = false;
    this.foreground = foreground;
    this.sync();
  }

  fadeForNavigation() {
    if (!this.tracks.playing || !this.volume || !this.foreground || this.leaving) return;
    this.leaving = true;
    this.sync();
    return CONTROL_FADE * 1000;
  }

  private sync() {
    if (!(this.foreground && !this.leaving && this.volume > 0)) return this.mix?.pause();
    this.mix?.wake();
    this.mix?.set(this.volume);
    if (this.mix) this.unlock();
  }

  private pump() {
    const context = this.mix?.context;
    if (!context || context.state !== 'running' || !this.volume || !this.foreground || this.leaving) return;
    this.mix?.set(this.volume);
    this.clock ??= setInterval(() => this.pump(), 500);
    if (this.pending || !this.tracks.needsNext(context.currentTime)) return;
    const queue = this.queue;
    this.pending = true;
    const settled = () => {
      if (this.queue !== queue) return;
      this.pending = false;
      if (!this.tracks.playing) {
        clearInterval(this.clock);
        this.clock = undefined;
      }
    };
    void this.enqueue(context, queue).then(settled, settled);
  }

  private async enqueue(context: AudioContext, queue: SoundtrackQueue) {
    const buffer = await queue.next(context);
    if (!buffer || queue.request.signal.aborted || this.queue !== queue) return;
    this.tracks.schedule(context, this.mix!.gain, buffer);
  }

  dispose() {
    this.queue.request.abort();
    clearInterval(this.clock);
    this.mix?.wake();
    closeSoundContext(this.mix?.context);
  }
}
