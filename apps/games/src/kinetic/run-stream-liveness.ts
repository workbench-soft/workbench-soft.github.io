export const RUN_STREAM_TIMEOUT = 10000;

// Heartbeats may be answered by a hibernating socket without waking the room.
// Track accepted simulation frames independently, only while visibly running.
export class RunStreamLiveness {
  private key?: string;
  private last = 0;
  private timer?: ReturnType<typeof setTimeout>;
  constructor(
    private readonly close: () => void,
    private readonly visible: () => boolean,
  ) {}

  observe(key?: string) {
    if (key === undefined) {
      this.stop();
      return;
    }
    if (key !== this.key) {
      this.key = key;
      this.last = Date.now();
    }
    if (this.visible() && this.timer === undefined) this.arm(RUN_STREAM_TIMEOUT);
  }

  private arm(ms: number) {
    this.timer = setTimeout(() => {
      this.timer = undefined;
      if (this.key === undefined || !this.visible()) return;
      const remaining = RUN_STREAM_TIMEOUT - (Date.now() - this.last);
      if (remaining > 0) this.arm(remaining);
      else {
        this.stop();
        this.close();
      }
    }, ms);
  }
  private cancel() {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }
  resume() {
    this.cancel();
    if (this.key !== undefined && this.visible()) {
      this.last = Date.now();
      this.arm(RUN_STREAM_TIMEOUT);
    }
  }
  stop() {
    this.cancel();
    this.key = undefined;
  }
}
