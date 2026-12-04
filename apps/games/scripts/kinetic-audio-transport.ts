import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createConnection } from 'node:net';
import { AudioTransportState } from './kinetic-audio-transport-state.ts';

export async function audioTransport(origin: string) {
  const target = new URL(origin);
  assert.equal(target.protocol, 'https:', 'Audio transport requires HTTPS');
  assert.ok(target.origin === origin, 'Audio transport requires a canonical origin without credentials or a path');
  const port = Number(target.port || 443);
  const authority = target.hostname + ':' + port;
  const host = target.hostname.replace(/^\[|\]$/g, '');
  const state = new AudioTransportState();
  const server = createServer((_request, response) => {
    response.writeHead(405, { Connection: 'close' }).end();
  });
  server.headersTimeout = 5000;
  server.on('clientError', (_error, socket) => socket.destroy());
  server.on('connection', (socket) => {
    state.track(socket);
    if (state.offline || state.closed) state.reject(socket);
  });
  server.on('connect', (request, client, head) => {
    if (state.offline || state.closed || request.url !== authority) {
      state.reject(client);
      return;
    }
    const upstream = createConnection({ host, port });
    state.track(upstream);
    state.pending.add(upstream);
    upstream.setTimeout(10000, () => upstream.destroy());
    client.once('close', () => upstream.destroy());
    upstream.once('close', () => client.destroy());
    upstream.once('connect', () => {
      state.pending.delete(upstream);
      if (state.offline || state.closed || client.destroyed) {
        upstream.destroy();
        return;
      }
      upstream.setTimeout(0);
      state.openedTunnels++;
      state.tunnels.add(client);
      client.write('HTTP/1.1 200 Connection Established\r\n\r\n');
      if (head.length) upstream.write(head);
      client.pipe(upstream);
      upstream.pipe(client);
    });
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  let closing: Promise<void> | undefined;
  return {
    proxy: { server: 'http://127.0.0.1:' + address.port },
    stats: () => state.stats(),
    async setOffline(offline: boolean) {
      assert.ok(!state.closed, 'Audio transport is closed');
      state.offline = offline;
      if (offline) await state.disconnect();
    },
    close() {
      if (closing) return closing;
      state.closed = true;
      state.offline = true;
      closing = Promise.all([
        new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve()))),
        state.disconnect(),
      ]).then(() => {});
      return closing;
    },
  };
}

export type AudioTransport = Awaited<ReturnType<typeof audioTransport>>;
