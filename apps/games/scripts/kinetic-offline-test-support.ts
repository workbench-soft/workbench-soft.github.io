import { runInNewContext } from 'node:vm';
import { vi } from 'vitest';
import { offlineWorker } from './kinetic-offline-worker.ts';

export const ORIGIN = 'https://games.example.test';
export const PAGE = '/games/kinetic/';
export const ASSET = '/games/_astro/local-engine.hash.js';
export const VERSION = 'build-a';
export const pageBody = (version = VERSION) => `<head><meta name="kinetic-offline-build" content="${version}"></head>`;
export const request = (path: string, mode = 'cors', method = 'GET') =>
  ({ url: new URL(path, ORIGIN).href, mode, method }) as Request;

class MemoryCache {
  readonly entries = new Map<string, Response>();
  quota = false;
  async match(path: string) {
    return this.entries.get(path)?.clone();
  }
  async put(path: string, response: Response) {
    if (this.quota) throw new DOMException('Storage full', 'QuotaExceededError');
    this.entries.set(path, response.clone());
  }
}

type WorkerEvent = {
  request?: Request;
  data?: unknown;
  ports?: { postMessage: (message: unknown) => void }[];
  waitUntil: (task: Promise<unknown>) => void;
  respondWith: (task: Promise<Response> | Response) => void;
};

export function offlineHarness(version = VERSION, assets = [PAGE, ASSET]) {
  const stores = new Map<string, MemoryCache>();
  const caches = {
    async open(name: string) {
      if (!stores.has(name)) stores.set(name, new MemoryCache());
      return stores.get(name)!;
    },
    async keys() {
      return [...stores.keys()];
    },
    async delete(name: string) {
      return stores.delete(name);
    },
  };
  const fetch = vi.fn<typeof globalThis.fetch>(async (input: RequestInfo | URL, _init?: RequestInit) => {
    const address = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    return new Response(new URL(address, ORIGIN).pathname === PAGE ? pageBody(version) : 'engine source');
  });
  const listeners = new Map<string, (event: WorkerEvent) => void>();
  const claim = vi.fn<() => Promise<void>>(async () => undefined);
  const self = {
    location: new URL(ORIGIN),
    clients: { claim },
    addEventListener: (type: string, handler: (event: WorkerEvent) => void) => listeners.set(type, handler),
  };
  runInNewContext(offlineWorker(version, assets), { self, caches, fetch, URL, Response });
  async function emit(type: string, fields: Partial<WorkerEvent> = {}) {
    const waits: Promise<unknown>[] = [];
    let response: Promise<Response> | Response | undefined;
    listeners.get(type)?.({
      ...fields,
      waitUntil: (task) => {
        waits.push(task);
      },
      respondWith: (task) => {
        response = task;
      },
    });
    await Promise.all(waits);
    return response;
  }
  async function status() {
    let message: unknown;
    await emit('message', {
      data: { t: 'kinetic-offline-status' },
      ports: [
        {
          postMessage: (value) => {
            message = value;
          },
        },
      ],
    });
    return message;
  }
  return { caches, stores, fetch, claim, emit, status, cacheName: 'kinetic-offline-' + version };
}
