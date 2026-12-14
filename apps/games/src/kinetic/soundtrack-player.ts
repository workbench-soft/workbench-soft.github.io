import type { SoundtrackMode } from './soundtrack-manifest.ts';
import { CONTROL_FADE, scheduleTrack, SoundtrackMix } from './soundtrack-mix.ts';
import { SoundtrackQueue } from './soundtrack-queue.ts';
import { closeSoundContext } from './sound-runtime.ts';

type Track = ReturnType<typeof scheduleTrack>;

export class SoundtrackPlayer {
  private mix?: SoundtrackMix;
  private current?: Track;
  private pending = false;
  private readonly queue: SoundtrackQueue;
  private volume = 0;
  private foreground = true;
  private leaving = false;
  private clock?: ReturnType<typeof setInterval>;

  constructor(
    mode: SoundtrackMode,
    private readonly onPlaying: (playing: boolean) => void,
  ) {
    this.queue = new SoundtrackQueue(mode);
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
    if (!this.current || !this.volume || !this.foreground || this.leaving) return;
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
    if (this.pending || (this.current && this.current.end - context.currentTime > 20)) return;
    this.pending = true;
    const settled = () => {
      this.pending = false;
      if (!this.current) {
        clearInterval(this.clock);
        this.clock = undefined;
      }
    };
    void this.enqueue(context).then(settled, settled);
  }

  private async enqueue(context: AudioContext) {
    const buffer = await this.queue.next(context);
    if (!buffer || this.queue.request.signal.aborted) return;
    const previous = this.current;
    const at = Math.max(context.currentTime + 0.03, previous ? previous.end - previous.fade : 0);
    const track = scheduleTrack(context, this.mix!.gain, buffer, at, () => {
      if (this.current === track) {
        this.current = undefined;
        this.onPlaying(false);
      }
    });
    this.current = track;
    if (!previous) this.onPlaying(true);
  }

  dispose() {
    this.queue.request.abort();
    clearInterval(this.clock);
    this.mix?.wake();
    closeSoundContext(this.mix?.context);
  }
}
