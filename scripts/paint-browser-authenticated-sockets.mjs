export function installAuthorizedSockets() {
  const NativeWebSocket = window.WebSocket;
  const sockets = new Set();
  window.WebSocket = class extends NativeWebSocket {
    constructor(...args) {
      super(...args);
      sockets.add(this);
      this.addEventListener('close', () => sockets.delete(this));
    }
  };
  return (presence) => {
    const socket = [...sockets].find((socket) => socket.readyState === 1 && socket.protocol === 'paint.v1');
    if (!socket) throw new Error('Authenticated test socket is unavailable.');
    socket.send(JSON.stringify({ v: 1, type: 'presence', presence }));
  };
}
