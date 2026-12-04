import { createRoomHttp, type RoomCredential, type RoomHttpOptions } from './room-http';
import { SharedRoomFailure } from './room-failure';
import { createRoomAssetApi } from './room-api-asset';
export { SharedRoomFailure } from './room-failure';
export type { RoomCredential } from './room-http';

export function createRoomApi(options: RoomHttpOptions = {}) {
  const { origin, send, read } = createRoomHttp(options);
  const path = (credential: RoomCredential, suffix = '') => {
    if (!/^[a-f0-9]{32}$/.test(credential.room) || !/^[a-f0-9]{64}$/.test(credential.token))
      throw new SharedRoomFailure('access');
    return '/rooms/' + credential.room + suffix;
  };
  async function json(route: string, method = 'GET', value?: unknown, credential?: RoomCredential, max = 12_000_000) {
    return send(
      route,
      method,
      value === undefined ? undefined : JSON.stringify(value),
      credential,
      value === undefined ? {} : { 'Content-Type': 'application/json' },
      async (response) => {
        if (response.status === 204) return undefined;
        const bytes = await read(response, max);
        try {
          return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
        } catch {
          throw new SharedRoomFailure('operation');
        }
      },
    );
  }
  return {
    origin,
    path,
    json,
    room: (credential: RoomCredential, suffix: string, method = 'GET', value?: unknown) =>
      json(path(credential, suffix), method, value, credential),
    asset: createRoomAssetApi({ send, read }, path),
  };
}
export type RoomApi = ReturnType<typeof createRoomApi>;
