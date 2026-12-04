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

describe('an actual offline transport outage', () => {
  it('cuts live and pending connections, denies new tunnels, and resumes explicitly', async () => {
    peer = await transportPeer();
    transport = await audioTransport(peer.origin);
    const live = await connectTunnel(transport.proxy, peer.authority);
    const pending = await proxySocket(transport.proxy);
    const closed = Promise.all([socketClosed(live), socketClosed(pending)]);
    await transport.setOffline(true);
    await closed;
    expect(transport.stats()).toMatchObject({ offline: true, activeSockets: 0, activeTunnels: 0, pendingTunnels: 0 });
    const opened = transport.stats().openedTunnels;
    const denied = await proxySocket(transport.proxy);
    const deniedClosed = socketClosed(denied);
    denied.write('CONNECT ' + peer.authority + ' HTTP/1.1\r\nHost: ' + peer.authority + '\r\n\r\n');
    await deniedClosed;
    expect(transport.stats()).toMatchObject({ openedTunnels: opened, activeSockets: 0 });
    expect(peer.accepted()).toBe(1);
    await transport.setOffline(false);
    const restored = await connectTunnel(transport.proxy, peer.authority);
    const response = once(restored, 'data');
    restored.write('restored');
    expect((await response)[0].toString()).toBe('restored');
    expect(transport.stats().openedTunnels).toBe(opened + 1);
  });

  it('closes every socket and listener idempotently without allowing reuse', async () => {
    peer = await transportPeer();
    transport = await audioTransport(peer.origin);
    await connectTunnel(transport.proxy, peer.authority);
    await proxySocket(transport.proxy);
    const first = transport.close();
    expect(transport.close()).toBe(first);
    await first;
    expect(transport.stats()).toMatchObject({ closed: true, offline: true, activeSockets: 0, activeTunnels: 0 });
    await expect(proxySocket(transport.proxy)).rejects.toThrow('ECONNREFUSED');
    await expect(transport.setOffline(false)).rejects.toThrow('closed');
  });
});
