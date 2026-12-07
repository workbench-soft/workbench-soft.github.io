// Generated from src/paint/engine/model-cache-entry.ts. Do not edit directly.
import { readModelResponse } from './model-response.js';
export async function readVerifiedModel(response, integrity, io, signal) {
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
export async function readCachedModel(cache, key, integrity, io, signal) {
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
