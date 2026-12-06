import type { Duplex } from 'node:stream';

const active = (values: Iterable<Duplex>) => [...values].filter((socket) => !socket.destroyed).length;

export class AudioTransportState {
  offline = false;
  closed = false;
  openedTunnels = 0;
  blockedConnects = 0;
  readonly pending = new Set<Duplex>();
  readonly tunnels = new Set<Duplex>();
  private readonly sockets = new Map<Duplex, Promise<void>>();

  track(socket: Duplex) {
    const closed = new Promise<void>((resolve) => {
      socket.once('close', () => {
        this.sockets.delete(socket);
        this.pending.delete(socket);
        this.tunnels.delete(socket);
        resolve();
      });
    });
    this.sockets.set(socket, closed);
    socket.on('error', () => {});
  }

  reject(socket: Duplex) {
    this.blockedConnects++;
    socket.destroy();
  }

  async disconnect() {
    const closing = [...this.sockets].map(([socket, closed]) => {
      socket.destroy();
      return closed;
    });
    await Promise.all(closing);
  }

  stats() {
    return {
      offline: this.offline,
      closed: this.closed,
      activeSockets: active(this.sockets.keys()),
      activeTunnels: active(this.tunnels),
      pendingTunnels: active(this.pending),
      openedTunnels: this.openedTunnels,
      blockedConnects: this.blockedConnects,
    };
  }
}
