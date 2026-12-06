import { afterEach, describe, expect, it } from 'vitest';
import { once } from 'node:events';
import { audioTransport, type AudioTransport } from './kinetic-audio-transport.ts';
import { connectTunnel, proxySocket, socketClosed, transportPeer } from './kinetic-audio-transport-fixture.ts';

let transport: AudioTransport | undefined;
let peer: Awaited<ReturnType<typeof transportPeer>> | undefined;
afterEach(async () => {
  await transport?.close();
  await peer?.close();
  transport = undefined;
  peer = undefined;
});

describe('native HTTPS CONNECT transport', () => {
  it('forwards opaque bytes unchanged only to its exact HTTPS authority', async () => {
    peer = await transportPeer();
    transport = await audioTransport(peer.origin);
    const socket = await connectTunnel(transport.proxy, peer.authority);
    const payload = Buffer.from([22, 3, 3, 0, 7, 0, 255, 48, 97]);
    const reply = once(socket, 'data');
    socket.write(payload);
    expect((await reply)[0]).toEqual(payload);
    expect(peer.received()).toEqual(payload);
    expect(transport.stats()).toMatchObject({ activeTunnels: 1, pendingTunnels: 0, openedTunnels: 1 });
  });

  it('rejects another host, another port and plain HTTP without reaching the target', async () => {
    peer = await transportPeer();
    transport = await audioTransport(peer.origin);
    for (const authority of [peer.authority.replace('127.0.0.1', 'localhost'), '127.0.0.1:1']) {
      const socket = await proxySocket(transport.proxy);
      const closed = socketClosed(socket);
      socket.write('CONNECT ' + authority + ' HTTP/1.1\r\nHost: ' + authority + '\r\n\r\n');
      await closed;
    }
    const socket = await proxySocket(transport.proxy);
    const reply = once(socket, 'data');
    socket.write('GET ' + peer.origin + '/ HTTP/1.1\r\nHost: ' + peer.authority + '\r\nConnection: close\r\n\r\n');
    expect((await reply)[0].toString()).toContain('405');
    expect(peer.accepted()).toBe(0);
    expect(transport.stats().openedTunnels).toBe(0);
  });

  it('requires an HTTPS origin without credentials, paths or query parameters', async () => {
    for (const origin of [
      'http://127.0.0.1',
      'https://user:secret@localhost',
      'https://localhost/path',
      'https://localhost?x',
    ])
      await expect(audioTransport(origin)).rejects.toThrow(/requires/);
  });

  it('closes a pending tunnel when the target refuses its connection', async () => {
    const unavailable = await transportPeer();
    await unavailable.close();
    transport = await audioTransport(unavailable.origin);
    const socket = await proxySocket(transport.proxy);
    const closed = socketClosed(socket);
    socket.write('CONNECT ' + unavailable.authority + ' HTTP/1.1\r\nHost: ' + unavailable.authority + '\r\n\r\n');
    await closed;
    expect(transport.stats()).toMatchObject({ activeSockets: 0, pendingTunnels: 0, openedTunnels: 0 });
  });
});
