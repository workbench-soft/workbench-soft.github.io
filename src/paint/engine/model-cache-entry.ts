import { readModelResponse } from './model-response.js';
import type { ModelCache, ModelIntegrity, ModelIO } from './model-cache-types.js';

export async function readVerifiedModel(
  response: Response,
  integrity: ModelIntegrity,
  io: ModelIO,
  signal?: AbortSignal,
): Promise<ArrayBuffer | null> {
  let bytes;
  try {
    bytes = await readModelResponse(response, signal, undefined, integrity.bytes);
  } catch {
    signal?.throwIfAborted();
    return null;
  }
  signal?.throwIfAborted();
  if (integrity.bytes !== undefined && bytes.byteLength !== integrity.bytes) return null;
  const verified = await io.verifyModel(bytes, integrity.hash);
  signal?.throwIfAborted();
  return verified ? bytes : null;
}

export async function readCachedModel(
  cache: ModelCache | null,
  key: string,
  integrity: ModelIntegrity,
  io: ModelIO,
  signal?: AbortSignal,
): Promise<ArrayBuffer | null> {
  signal?.throwIfAborted();
  const stored = await cache?.match(key);
  if (!stored) {
    signal?.throwIfAborted();
    return null;
  }
  const bytes = await readVerifiedModel(stored, integrity, io, signal);
  signal?.throwIfAborted();
  if (!bytes) {
    await cache?.delete(key);
    signal?.throwIfAborted();
  }
  return bytes;
}
