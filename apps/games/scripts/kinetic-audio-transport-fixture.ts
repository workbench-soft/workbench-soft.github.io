import { createConnection, createServer, type Socket } from 'node:net';
import { once } from 'node:events';

export async function transportPeer() {
  const sockets = new Set<Socket>();
  const received: Buffer[] = [];
  let accepted = 0;
  const server = createServer((socket) => {
    accepted++;
    sockets.add(socket);
    socket.on('error', () => {});
    socket.once('close', () => sockets.delete(socket));
    socket.on('data', (bytes) => {
      received.push(typeof bytes === 'string' ? Buffer.from(bytes) : bytes);
      socket.write(bytes);
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('TCP fixture must have an address');
  return {
    authority: '127.0.0.1:' + address.port,
    origin: 'https://127.0.0.1:' + address.port,
    accepted: () => accepted,
    received: () => Buffer.concat(received),
    async close() {
      for (const socket of sockets) socket.destroy();
      await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    },
  };
}

export async function proxySocket(proxy: { server: string }) {
  const url = new URL(proxy.server);
  const socket = createConnection({ host: url.hostname, port: Number(url.port) });
  socket.on('error', () => {});
  await once(socket, 'connect');
  return socket;
}

export const socketClosed = (socket: Socket) => new Promise<void>((resolve) => socket.once('close', () => resolve()));

export async function connectTunnel(proxy: { server: string }, authority: string) {
  const socket = await proxySocket(proxy);
  const response = once(socket, 'data');
  socket.write('CONNECT ' + authority + ' HTTP/1.1\r\nHost: ' + authority + '\r\n\r\n');
  const [header] = await response;
  if (!header.toString().startsWith('HTTP/1.1 200')) throw new Error('Tunnel was not established');
  return socket;
}
