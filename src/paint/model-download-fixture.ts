import { webcrypto } from 'node:crypto';
import { vi } from 'vitest';
import { createModelIO } from '../../public/paint/modules/model-io.js';

export function downloadFixture(response: Response) {
  const fetch = vi.fn(async (_url: string, _init?: RequestInit) => response);
  const platform = {
    fetch,
    crypto: webcrypto,
    location: { hostname: 'model.test', origin: 'https://model.test' },
    caches: {
      open: async () => ({
        match: async () => undefined,
        put: async () => {},
        delete: async () => false,
      }),
    },
  };
  return { fetch, io: createModelIO(platform) };
}

export function streamedResponse(chunks: number[][] = [], headers?: HeadersInit, status = 200, close = false) {
  const cancel = vi.fn();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(Uint8Array.from(chunk));
      if (close) controller.close();
    },
    cancel,
  });
  const response = new Response(body, { headers, status });
  return { ...downloadFixture(response), response, body, cancel };
}

export function bodylessResponse(arrayBuffer: () => Promise<ArrayBuffer>, length?: string) {
  const response = new Response(null, { headers: length ? { 'content-length': length } : undefined });
  vi.spyOn(response, 'arrayBuffer').mockImplementation(arrayBuffer);
  return downloadFixture(response);
}
