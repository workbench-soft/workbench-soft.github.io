import { SOUND_FADE } from './sound-voice.ts';

export class SoundContext {
  awake = false;
  private disposed = false;
  private resuming = false;
  private suspending = false;
  private timer?: ReturnType<typeof setTimeout>;

  constructor(
    private readonly context: AudioContext,
    private readonly volume: (active: boolean) => void,
    private readonly ready: () => void,
  ) {}

  wake() {
    if (this.disposed || this.context.state === 'closed') return;
    const changed = !this.awake;
    this.awake = true;
    clearTimeout(this.timer);
    this.timer = undefined;
    if (this.context.state === 'running' && !this.suspending) {
      this.volume(true);
      if (changed) this.ready();
      return;
    }
    if (this.resuming) return;
    this.resuming = true;
    try {
      void this.context.resume().then(
        () => {
          this.resuming = false;
          if (this.disposed) return;
          if (!this.awake) this.suspend();
          else {
            this.volume(true);
            this.ready();
          }
        },
        () => {
          this.resuming = false;
        },
      );
    } catch {
      this.resuming = false;
    }
  }

  silence() {
    if (this.disposed) return;
    this.awake = false;
    this.volume(false);
    if (this.timer) return;
    this.timer = setTimeout(
      () => {
        this.timer = undefined;
        if (!this.awake) this.suspend();
      },
      SOUND_FADE * 1000 + 20,
    );
  }

  private suspend() {
    if (this.disposed || this.suspending || this.context.state !== 'running') return;
    this.suspending = true;
    try {
      void this.context.suspend().then(
        () => {
          this.suspending = false;
          if (this.awake) this.wake();
        },
        () => {
          this.suspending = false;
        },
      );
    } catch {
      this.suspending = false;
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.awake = false;
    clearTimeout(this.timer);
    try {
      void this.context.close().catch(() => {});
    } catch {
      /* Closing audio is best effort. */
    }
  }
}
