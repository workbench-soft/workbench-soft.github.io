import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, it } from 'vitest';
import { probeRoomUpgrade } from './kinetic-release-upgrade.ts';

it('reports the HTTP rejection and Cloudflare code without exposing the body', async () => {
  const server = createServer((req, res) => {
    expect(req.headers.upgrade).toBe('websocket');
    res.writeHead(503, { 'cf-ray': 'test-ray' });
    res.end('error code: 1102 private response text');
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const { port } = server.address() as AddressInfo;
    expect(await probeRoomUpgrade(new URL('ws://127.0.0.1:' + port))).toEqual({
      status: 503,
      ray: 'test-ray',
      cloudflareCode: '1102',
    });
  } finally {
    server.close();
  }
});

it('closes a successful diagnostic upgrade without leaving a second peer connected', async () => {
  const server = createServer();
  server.on('upgrade', (_req, socket) => {
    socket.write('HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n');
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const { port } = server.address() as AddressInfo;
    expect(await probeRoomUpgrade(new URL('ws://127.0.0.1:' + port))).toEqual({ status: 101, ray: '' });
  } finally {
    server.close();
  }
});
