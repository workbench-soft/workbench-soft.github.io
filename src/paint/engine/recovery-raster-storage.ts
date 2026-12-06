import type { AutosaveRecord } from './autosave-record.js';

type Draft = AutosaveRecord<unknown>;
type Value = Record<string, unknown>;
type Transform = (png: unknown) => Promise<unknown>;
const maxBytes = 64 * 1024 * 1024;

function isRecord(value: unknown): value is Value {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

async function mapRasters(project: unknown, transform: Transform): Promise<unknown> {
  if (!isRecord(project) || !Array.isArray(project.layers)) return project;
  const layers = [];
  for (const layer of project.layers as unknown[]) {
    if (!isRecord(layer)) {
      layers.push(layer);
      continue;
    }
    const next: Value = { ...layer, png: await transform(layer.png) };
    if (isRecord(layer.originalRaster))
      next.originalRaster = { ...layer.originalRaster, png: await transform(layer.originalRaster.png) };
    layers.push(next);
  }
  return { ...project, layers };
}

async function bufferRecord(record: Draft): Promise<Draft> {
  const buffers = new WeakMap<Blob, ArrayBuffer>();
  const convert = async (png: unknown) => {
    if (!(png instanceof Blob) || png.type !== 'image/png') return png;
    if (png.size > maxBytes) throw Error('Project PNG exceeds the 64 MiB limit.');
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

function blobStorageFailure(error: unknown) {
  return (
    (error instanceof Error || error instanceof DOMException) &&
    error.name === 'UnknownError' &&
    error.message.includes('Error preparing Blob/File data to be stored in object store')
  );
}

// Only retry the known Blob serialization failure after the failed transaction aborts.
export function createRecoveryWriter(write: (record: Draft) => Promise<unknown>) {
  let useBuffers = false;
  return async (record: Draft) => {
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

const restored = new WeakMap<object, WeakMap<ArrayBuffer, Blob>>();

export function restoreRecoveryRasters(project: unknown, operation: object) {
  let blobs = restored.get(operation);
  if (!blobs) {
    blobs = new WeakMap();
    restored.set(operation, blobs);
  }
  const cache = blobs;
  return mapRasters(project, async (png) => {
    if (!(png instanceof ArrayBuffer)) return png;
    if (png.byteLength > maxBytes) throw Error('Project PNG exceeds the 64 MiB limit.');
    let blob = cache.get(png);
    if (!blob) {
      blob = new Blob([png], { type: 'image/png' });
      cache.set(png, blob);
    }
    return blob;
  });
}
