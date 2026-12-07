import { HEARTBEAT_PING, HEARTBEAT_VERSION } from '../shared/machine-heartbeat.ts';

export const SYNC_TIMEOUT = 15000;
export const HEARTBEAT_INTERVAL = 20000;
export const HEARTBEAT_TIMEOUT = 10000;

export class SocketLiveness {
  private timer?: ReturnType<typeof setTimeout>;
  private ready = false;
  private supported = false;
  private waiting = false;
  private stopped = false;

  constructor(
    private readonly send: () => void,
    private readonly close: () => void,
    private readonly visible: () => boolean,
  ) {
    this.resume();
  }

  private cancel() {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.waiting = false;
  }

  private schedule(ms: number, action: () => void) {
    this.timer = setTimeout(() => {
      this.timer = undefined;
      if (!this.stopped && this.visible()) action();
    }, ms);
  }

  welcome(version: unknown) {
    this.supported = version === HEARTBEAT_VERSION;
  }

  synchronized() {
    if (this.ready || this.stopped) return;
    this.ready = true;
    this.cancel();
    if (this.supported && this.visible()) this.schedule(HEARTBEAT_INTERVAL, () => this.probe());
  }

  pong(version: unknown) {
    if (version !== HEARTBEAT_VERSION || !this.waiting || this.stopped) return;
    this.cancel();
    if (this.visible()) this.schedule(HEARTBEAT_INTERVAL, () => this.probe());
  }

  private probe() {
    this.waiting = true;
    this.schedule(HEARTBEAT_TIMEOUT, () => this.expire());
    try {
      this.send();
    } catch {
      this.expire();
    }
  }

  private expire() {
    this.stop();
    this.close();
  }

  resume() {
    this.cancel();
    if (this.stopped || !this.visible()) return;
    if (!this.ready) this.schedule(SYNC_TIMEOUT, () => this.expire());
    else if (this.supported) this.probe();
  }

  stop() {
    this.cancel();
    this.stopped = true;
  }
}

export function watchSocket(socket: WebSocket) {
  const watch = new SocketLiveness(
    () => socket.send(HEARTBEAT_PING),
    () => socket.close(4000, 'Room connection timed out'),
    () => document.visibilityState !== 'hidden',
  );
  const resume = () => watch.resume();
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('online', resume);
  socket.addEventListener(
    'close',
    () => {
      watch.stop();
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('online', resume);
    },
    { once: true },
  );
  return watch;
}
