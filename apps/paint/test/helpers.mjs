import assert from 'node:assert/strict';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { Miniflare, convertV4MiniflareOptions, Log, LogLevel } from 'miniflare';
import * as Y from 'yjs';
import WebSocket from 'ws';

export { Y, randomUUID, assert };
export const origin = 'http://127.0.0.1:8790';
export const base = 'https://paint.test/v1';
export const b64 = (bytes) => Buffer.from(bytes).toString('base64');
export const unb64 = (value) => new Uint8Array(Buffer.from(value, 'base64'));
export const secret = () => randomBytes(32).toString('hex');
export const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
export async function startService({ origin: allowedOrigin = origin, port = 0 } = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'paint-service-'));
  const compiled = await build({
    entryPoints: [fileURLToPath(new URL('../worker/index.ts', import.meta.url))],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'neutral',
    target: 'es2023',
    external: ['cloudflare:workers'],
    conditions: ['workerd', 'worker', 'browser'],
  });
  let runtime;
  let stopped = false;
  let boundPort = port;
  const start = async () => {
    runtime = new Miniflare(
      convertV4MiniflareOptions({
        name: 'paint-test',
        port: boundPort,
        modules: true,
        script: compiled.outputFiles[0].text,
        compatibilityDate: '2026-11-19',
        resourcePersistencePath: directory,
        durableObjects: { PAINT_ROOMS: { className: 'PaintRoom', useSQLite: true } },
        r2Buckets: { PAINT_ASSETS: 'paint-private-test' },
        bindings: {
          PAINT_ALLOWED_ORIGINS: 'https://workbench-soft.com',
          PAINT_LOCAL_ORIGINS: allowedOrigin,
          PAINT_RELEASE: 'integration-test',
        },
        log: new Log(LogLevel.ERROR),
        logRequests: false,
        cf: false,
        telemetry: { enabled: false },
      }),
    );
    boundPort = Number((await runtime.ready).port);
    stopped = false;
  };
  const stop = async () => {
    if (!stopped) {
      await runtime.dispose();
      stopped = true;
    }
  };
  await start();
  return {
    origin: allowedOrigin,
    get runtime() {
      return runtime;
    },
    stop,
    async restart() {
      await stop();
      await start();
    },
    async close() {
      await stop();
      await rm(directory, { recursive: true, force: true });
    },
    request(path, { token, json, headers, method = 'GET', body, requestOrigin = allowedOrigin } = {}) {
      return runtime.dispatchFetch(base + path, {
        method,
        body: json === undefined ? body : JSON.stringify(json),
        ...(body instanceof ReadableStream ? { duplex: 'half' } : {}),
        headers: {
          ...(requestOrigin ? { Origin: requestOrigin } : {}),
          ...(token ? { Authorization: 'Bearer ' + token } : {}),
          ...(json === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...headers,
        },
      });
    },
  };
}
export async function successful(response, status = 200) {
  assert.equal(response.status, status, await response.clone().text());
  return response.json();
}
export async function reserved(service, name = 'Private Paint') {
  const room = randomBytes(16).toString('hex');
  const ownerToken = secret();
  const data = await successful(
    await service.request('/rooms', { method: 'POST', json: { v: 1, room, token: ownerToken, name } }),
    201,
  );
  return { room, ownerToken, data, path: '/rooms/' + room };
}
export async function initialized(service, size = { width: 8, height: 8 }) {
  const f = await reserved(service);
  const bytes = new Uint8Array(size.width * size.height * 4).fill(255);
  const asset = digest(bytes);
  await successful(
    await service.request(f.path + '/assets/' + asset, {
      method: 'PUT',
      token: f.ownerToken,
      body: bytes,
      headers: {
        'Content-Type': 'application/vnd.paint.rgba',
        'X-Paint-Width': String(size.width),
        'X-Paint-Height': String(size.height),
      },
    }),
    201,
  );
  const doc = new Y.Doc();
  doc.getMap('paint:metadata:v1').set('header', { version: 1, ...size });
  const layerId = randomBytes(16).toString('hex');
  doc.getMap('paint:layers:v1').set(
    layerId,
    new Y.Map(
      Object.entries({
        name: 'Background',
        visible: true,
        locked: false,
        opacity: 1,
        blend: 'source-over',
        asset,
        order: 0,
      }),
    ),
  );
  const id = randomUUID();
  const update = b64(Y.encodeStateAsUpdate(doc));
  const ack = await successful(
    await service.request(f.path + '/initialize', { method: 'POST', token: f.ownerToken, json: { v: 1, id, update } }),
  );
  return { ...f, bytes, asset, layerId, doc, size, initialize: { v: 1, id, update }, ack };
}
export async function inviteMember(service, f, role = 'editor', options = {}) {
  const invite = await successful(
    await service.request(f.path + '/invites', { method: 'POST', token: f.ownerToken, json: { role, ...options } }),
    201,
  );
  const token = secret();
  const joined = await successful(
    await service.request(f.path + '/join', { method: 'POST', json: { invite: invite.token, token } }),
    201,
  );
  return { token, member: joined.member, invite };
}
export function cloneDoc(state) {
  const doc = new Y.Doc();
  Y.applyUpdate(doc, unb64(state.update));
  return doc;
}
export function change(doc, action) {
  const before = Y.encodeStateVector(doc);
  doc.transact(action);
  return b64(Y.encodeStateAsUpdate(doc, before));
}
export function stroke(doc, layerId, start = 0, rgba = [255, 0, 0, 255], pixelCount = 64) {
  return change(doc, () =>
    doc
      .getArray('paint:raster:v1')
      .push([{ layerId, patch: { pixelCount, runs: [{ start, rgba: Uint8Array.from(rgba) }] } }]),
  );
}
export const commitBody = (update) => ({ v: 1, type: 'commit', id: randomUUID(), update });
export async function socket(service, f, token) {
  const ticket = await successful(await service.request(f.path + '/tickets', { method: 'POST', token }));
  const address = new URL('/v1' + f.path + '/socket', await service.runtime.ready);
  address.protocol = 'ws:';
  const ws = new WebSocket(address, ['paint.v1', 'ticket.' + ticket.ticket], {
    origin: service.origin,
    closeTimeout: 200,
  });
  const messages = [];
  const waiters = new Set();
  let closed = null;
  ws.addEventListener('message', (event) => {
    messages.push(JSON.parse(String(event.data)));
    for (const notify of waiters) notify();
  });
  ws.addEventListener('close', (event) => {
    closed = event.code;
    for (const notify of waiters) notify();
  });
  await new Promise((resolve, reject) => {
    ws.once('open', resolve);
    ws.once('error', reject);
  });
  assert.equal(ws.protocol, 'paint.v1');
  const wait = (predicate, timeout = 5000) =>
    new Promise((resolve, reject) => {
      let timer;
      const check = () => {
        const index = messages.findIndex(predicate);
        if (index >= 0) {
          clearTimeout(timer);
          waiters.delete(check);
          resolve(messages.splice(index, 1)[0]);
        }
      };
      timer = setTimeout(() => {
        waiters.delete(check);
        reject(
          new Error('Timed out waiting for socket message; closed=' + closed + ', queued=' + JSON.stringify(messages)),
        );
      }, timeout);
      waiters.add(check);
      check();
    });
  const waitClosed = () =>
    closed === null
      ? new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('Socket did not close')), 5000);
          ws.once('close', (code) => {
            clearTimeout(timer);
            resolve(code);
          });
        })
      : Promise.resolve(closed);
  return {
    ws,
    ticket,
    wait,
    waitClosed,
    messages,
    send: (body) => ws.send(JSON.stringify(body)),
    get closed() {
      return closed;
    },
    close: () => ws.close(1000, 'test finished'),
  };
}
