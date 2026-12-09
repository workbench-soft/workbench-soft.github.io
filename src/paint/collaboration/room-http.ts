import { serviceOrigin } from '../../../apps/paint/src/protocol';
import { readRoomResponse } from './room-bytes';
import { SharedRoomFailure } from './room-failure';
import { configuredRoomStage } from './room-staging-origin';

export type RoomCredential = { room: string; token: string };
export type RoomHttpOptions = { origin?: string; fetch?: typeof fetch; signal?: AbortSignal; documentVersion?: 3 };
export function createRoomHttp(options: RoomHttpOptions = {}) {
  const stage = configuredRoomStage();
  const origin = options.origin ?? stage?.service ?? serviceOrigin;
  const endpoint = new URL(origin);
  if (
    origin !== endpoint.origin ||
    (stage
      ? origin !== stage.service
      : origin !== serviceOrigin &&
        !(endpoint.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname)))
  )
    throw new SharedRoomFailure('access');
  const request = options.fetch ?? globalThis.fetch.bind(globalThis);
  const versionHeaders: Record<string, string> =
    options.documentVersion === 3 ? { 'X-Paint-Document-Version': '3' } : {};
  async function send<T>(
    route: string,
    method: string,
    body: BodyInit | undefined,
    credential: RoomCredential | undefined,
    headers: Record<string, string>,
    accept: (response: Response) => Promise<T>,
    requestSignal?: AbortSignal,
  ) {
    if (!/^\/rooms(?:\/[a-zA-Z0-9/-]+)?$/.test(route)) throw new SharedRoomFailure('operation');
    const abort = new AbortController();
    const cancel = () => abort.abort();
    const timer = setTimeout(cancel, 120_000);
    options.signal?.addEventListener('abort', cancel, { once: true });
    requestSignal?.addEventListener('abort', cancel, { once: true });
    if (options.signal?.aborted) cancel();
    if (requestSignal?.aborted) cancel();
    try {
      let response: Response;
      try {
        response = await request(origin + '/v1' + route, {
          method,
          body,
          signal: abort.signal,
          credentials: 'omit',
          cache: 'no-store',
          redirect: 'error',
          referrerPolicy: 'no-referrer',
          headers: {
            ...headers,
            ...versionHeaders,
            ...(credential ? { Authorization: 'Bearer ' + credential.token } : {}),
          },
        });
      } catch {
        requestSignal?.throwIfAborted();
        throw new SharedRoomFailure('network');
      }
      if (!response.ok) {
        await response.body?.cancel().catch(() => {});
        const code = [401, 403].includes(response.status)
          ? 'access'
          : response.status === 413
            ? 'limit'
            : response.status >= 500 || response.status === 429
              ? 'network'
              : 'operation';
        throw new SharedRoomFailure(code, response.status);
      }
      return await accept(response);
    } finally {
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', cancel);
      requestSignal?.removeEventListener('abort', cancel);
    }
  }
  async function read(response: Response, max: number) {
    try {
      return await readRoomResponse(response, max);
    } catch (error) {
      throw new SharedRoomFailure(error instanceof RangeError ? 'limit' : 'network');
    }
  }
  return { origin, send, read };
}
