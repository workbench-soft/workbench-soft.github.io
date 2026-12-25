import { createRoomApi, SharedRoomFailure, type RoomCredential } from './room-api';
import { publishedRoomEditorOrigin } from './room-staging-origin';

type Options = { origin?: string; documentVersion?: number; editorOrigin?: string };

/** The service answers only a known editor origin, which a script has to name by itself. */
export function createBackupApi({ origin, documentVersion, editorOrigin = publishedRoomEditorOrigin }: Options = {}) {
  return createRoomApi({
    ...(origin ? { origin } : {}),
    ...(documentVersion === 3 ? { documentVersion } : {}),
    fetch: (url, init) =>
      fetch(url, { ...init, headers: { ...(init?.headers as Record<string, string>), Origin: editorOrigin } }),
  });
}

/** A version 3 room answers only a client that asks for version 3. */
export async function openBackupApi(options: Options, credential: RoomCredential) {
  const api = createBackupApi(options);
  try {
    await api.room(credential, '/session');
    return api;
  } catch (error) {
    if (!(error instanceof SharedRoomFailure) || error.status !== 409) throw error;
    return createBackupApi({ ...options, documentVersion: 3 });
  }
}
