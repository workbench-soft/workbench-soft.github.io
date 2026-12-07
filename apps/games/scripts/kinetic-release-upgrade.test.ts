import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, it } from 'vitest';
import { probeRoomAdmission, probeRoomUpgrade } from './kinetic-release-upgrade.ts';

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

it('probes the same room via rejected anonymous GET without upgrade or membership creation', async () => {
  const server = createServer((req, res) => {
    expect(req.method).toBe('GET');
    expect(req.url).toBe('/games/ws/machine/test-room/membership');
    expect(req.headers.upgrade).toBeUndefined();
    expect(req.headers.cookie).toBeUndefined();
    res.writeHead(403, { 'cf-ray': 'test-http-ray' });
    res.end('Membership not authorized');
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const { port } = server.address() as AddressInfo;
    const endpoint = new URL('ws://127.0.0.1:' + port + '/games/ws/machine/test-room?frameAck=1');
    expect(await probeRoomAdmission(endpoint)).toEqual({ status: 403, ray: 'test-http-ray' });
  } finally {
    server.close();
  }
});
