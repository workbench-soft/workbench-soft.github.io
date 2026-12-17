// Generated from src/paint/engine/recovery-raster-storage.ts. Do not edit directly.
import { projectPngByteLimit } from './raster-limits.js';
function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
async function mapRasters(project, transform) {
  if (!isRecord(project) || !Array.isArray(project.layers)) return project;
  const layers = [];
  for (const layer of project.layers) {
    if (!isRecord(layer)) {
      layers.push(layer);
      continue;
    }
    const next = {
      ...layer,
      png: await transform(layer.png, projectPngByteLimit(project.width, project.height)),
    };
    if (isRecord(layer.originalRaster)) {
      const source = layer.originalRaster;
      const limit = projectPngByteLimit(source.width ?? project.width, source.height ?? project.height);
      next.originalRaster = { ...source, png: await transform(source.png, limit) };
    }
    layers.push(next);
  }
  return { ...project, layers };
}
async function bufferRecord(record) {
  const buffers = new WeakMap();
  const convert = async (png, maxBytes) => {
    if (!(png instanceof Blob) || png.type !== 'image/png') return png;
    if (png.size > maxBytes) throw Error('Project PNG exceeds the ' + maxBytes / (1024 * 1024) + ' MiB limit.');
    let bytes = buffers.get(png);
    if (!bytes) {
      bytes = await png.arrayBuffer();
      buffers.set(png, bytes);
    }
    return bytes;
  };
  const project = await mapRasters(record.project, convert);
  const baseline = await mapRasters(record.baseline, convert);
  const undo = [];
  const redo = [];
  for (const entry of record.undo) undo.push(await mapRasters(entry, convert));
  for (const entry of record.redo) redo.push(await mapRasters(entry, convert));
  return { ...record, project, baseline, undo, redo };
}
function blobStorageFailure(error) {
  return (
    (error instanceof Error || error instanceof DOMException) &&
    error.name === 'UnknownError' &&
    error.message.includes('Error preparing Blob/File data to be stored in object store')
  );
}
export function createRecoveryWriter(write) {
  let useBuffers = false;
  return async (record) => {
    if (!useBuffers) {
      try {
        return await write(record);
      } catch (error) {
        if (!blobStorageFailure(error)) throw error;
      }
    }
    const result = await write(await bufferRecord(record));
    useBuffers = true;
    return result;
  };
}
const restored = new WeakMap();
export function restoreRecoveryRasters(project, operation) {
  let blobs = restored.get(operation);
  if (!blobs) {
    blobs = new WeakMap();
    restored.set(operation, blobs);
  }
  const cache = blobs;
  return mapRasters(project, async (png, maxBytes) => {
    if (!(png instanceof ArrayBuffer)) return png;
    if (png.byteLength > maxBytes) throw Error('Project PNG exceeds the ' + maxBytes / (1024 * 1024) + ' MiB limit.');
    let blob = cache.get(png);
    if (!blob) {
      blob = new Blob([png], { type: 'image/png' });
      cache.set(png, blob);
    }
    return blob;
  });
}
