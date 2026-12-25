import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { request } from 'node:http';
import { createServer } from 'node:https';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

/** A certificate for this run only. Each browser of the check accepts it for its own test tab. */
export async function certificate() {
  const folder = await mkdtemp(join(tmpdir(), 'paint-two-device-'));
  const [key, cert] = [join(folder, 'key.pem'), join(folder, 'cert.pem')];
  const names = ['-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost'];
  try {
    await run('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-keyout', key, '-out', cert, ...names], { env: { ...process.env, MSYS_NO_PATHCONV: '1', MSYS2_ARG_CONV_EXCL: '*' } }); // prettier-ignore
    return { key: await readFile(key), cert: await readFile(cert) };
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}

/**
 * Sends HTTPS requests and WebSocket upgrades on to a plain server of this PC.
 * A closed gate ends each connection. An armed gate closes on the next change a device sends.
 */
export async function secure(tls, port, upstream, gate = {}) {
  const sockets = new Set();
  const cut = () => sockets.forEach((socket) => socket.destroy());
  const forward = (incoming) => {
    const { hostname, port: target, host } = new URL(upstream());
    const headers = { ...incoming.headers, host };
    return request({ hostname, port: target, method: incoming.method, path: incoming.url, headers });
  };
  const server = createServer(tls, (incoming, outgoing) => {
    if (gate.armed && incoming.method === 'POST' && incoming.url.endsWith('/commits')) {
      Object.assign(gate, { armed: false, closed: true });
      return cut();
    }
    const passed = forward(incoming);
    passed.on('response', (answer) => {
      outgoing.writeHead(answer.statusCode, answer.headers);
      answer.pipe(outgoing);
    });
    passed.on('error', () => outgoing.destroy());
    incoming.pipe(passed);
  });
  server.on('upgrade', (incoming, socket, asked) => {
    const passed = forward(incoming);
    passed.on('upgrade', (answer, peer, early) => {
      const lines = Object.entries(answer.headers).map(([name, value]) => `${name}: ${value}`);
      socket.write(['HTTP/1.1 101 Switching Protocols', ...lines, '', ''].join('\r\n'));
      // The first message can arrive together with the handshake.
      socket.write(early);
      peer.write(asked);
      peer.pipe(socket).pipe(peer);
      for (const end of [peer, socket])
        for (const event of ['error', 'close']) end.on(event, () => (peer.destroy(), socket.destroy()));
    });
    passed.on('response', () => socket.destroy());
    passed.on('error', () => socket.destroy());
    passed.end();
  });
  server.on('connection', (socket) => {
    if (gate.closed) return socket.destroy();
    sockets.add(socket);
    socket.on('error', () => {}).on('close', () => sockets.delete(socket));
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve));
  return { cut, close: () => (cut(), server.close()) };
}
