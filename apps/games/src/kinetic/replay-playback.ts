import type { ReplayRenderer } from './replay-renderer.ts';

export class ReplayPlayback {
  speed = 1;
  playing = false;
  private frame?: number;
  private previous = 0;
  private notified = 0;
  constructor(
    readonly renderer: ReplayRenderer,
    private readonly changed: (tick: number, playing: boolean) => void,
  ) {}
  seek(tick: number) {
    this.stop();
    this.renderer.draw(tick);
    this.changed(this.renderer.tick, false);
  }
  play() {
    if (this.playing) return;
    if (this.renderer.tick >= this.renderer.document.checkpoint.tick) this.renderer.draw(0);
    this.playing = true;
    this.previous = this.notified = performance.now();
    this.changed(this.renderer.tick, true);
    this.frame = requestAnimationFrame(this.advance);
  }
  pause() {
    const changed = this.playing;
    this.stop();
    if (changed) this.changed(this.renderer.tick, false);
  }
  private stop() {
    this.playing = false;
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.frame = undefined;
  }
  private advance = (now: number) => {
    this.frame = undefined;
    if (!this.playing) return;
    if (document.visibilityState === 'hidden') {
      this.pause();
      return;
    }
    const elapsed = Math.min(100, Math.max(0, now - this.previous));
    this.previous = now;
    this.renderer.draw(this.renderer.tick + elapsed * 0.06 * this.speed);
    if (this.renderer.tick >= this.renderer.document.checkpoint.tick) {
      this.pause();
      return;
    }
    if (now - this.notified >= 250) {
      this.notified = now;
      this.changed(this.renderer.tick, true);
    }
    this.frame = requestAnimationFrame(this.advance);
  };
  dispose() {
    this.stop();
  }
}
