import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { Miniflare, convertV4MiniflareOptions, Log, LogLevel } from 'miniflare';
import { origin, base } from './fixture-bytes.mjs';
export async function startService({
  origin: allowedOrigin = origin,
  httpsOrigins = 'https://workbench-soft.com',
  loopbackOrigins = allowedOrigin,
  port = 0,
  enableV3 = false,
  enableV3Generations = false,
} = {}) {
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
          PAINT_ALLOWED_ORIGINS: httpsOrigins,
          PAINT_LOCAL_ORIGINS: loopbackOrigins,
          PAINT_RELEASE: 'integration-test',
          ...(enableV3 ? { PAINT_ENABLE_V3: 'true' } : {}),
          ...(enableV3Generations ? { PAINT_ENABLE_V3_GENERATIONS: 'true' } : {}),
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
