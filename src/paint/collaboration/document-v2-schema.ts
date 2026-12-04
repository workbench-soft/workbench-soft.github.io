import { validateHeader, validateLayer, validateLayerId } from './layer-metadata';
import { v2Object, v2Keys, v2Hash, v2Uuid, validateLayerObject } from './document-v2-object';
import type { DocumentV2Header, DocumentV2Layer, DocumentV2Operation } from './document-v2-types';

export function validateDocumentV2Header(value: unknown): DocumentV2Header {
  const item = v2Object(value);
  v2Keys(item, ['version', 'width', 'height']);
  const header = validateHeader(item);
  if (header.width > 8192 || header.height > 8192) throw new RangeError('Shared dimensions exceed the editor limit.');
  return header;
}
export function validateDocumentV2Layer(value: unknown): DocumentV2Layer {
  const item = v2Object(value);
  v2Keys(item, [
    'id',
    'name',
    'visible',
    'locked',
    'opacity',
    'blend',
    'asset',
    'order',
    'deleted',
    'createdBy',
    'object',
  ]);
  const base = validateLayer(item as DocumentV2Layer);
  if (typeof item.deleted !== 'boolean' || !v2Uuid(item.createdBy)) throw new TypeError('Invalid layer lifecycle.');
  return { ...base, deleted: item.deleted, createdBy: item.createdBy, object: validateLayerObject(item.object) };
}
export function validateDocumentV2Operation(
  value: unknown,
  header: DocumentV2Header,
  epoch: number,
): DocumentV2Operation {
  const item = v2Object(value);
  if (!v2Uuid(item.id) || !v2Uuid(item.author) || item.epoch !== epoch || !Number.isSafeInteger(epoch) || epoch < 1)
    throw new TypeError('Invalid shared operation identity.');
  validateLayerId(item.layerId as string);
  if (item.kind === 'patch') {
    v2Keys(item, ['id', 'author', 'epoch', 'layerId', 'kind', 'patch']);
    const patch = v2Object(item.patch);
    v2Keys(patch, ['pixelCount', 'runs']);
    if (patch.pixelCount !== header.width * header.height || !Array.isArray(patch.runs) || !patch.runs.length)
      throw new TypeError('Invalid shared patch.');
    let end = 0,
      bytes = 0;
    for (const raw of patch.runs) {
      const run = v2Object(raw);
      v2Keys(run, ['start', 'rgba']);
      if (
        !Number.isSafeInteger(run.start) ||
        (run.start as number) < end ||
        !(run.rgba instanceof Uint8Array) ||
        !run.rgba.length ||
        run.rgba.length % 4
      )
        throw new TypeError('Invalid shared patch run.');
      end = (run.start as number) + run.rgba.length / 4;
      bytes += run.rgba.length;
      if (end > header.width * header.height || bytes > 6_291_456)
        throw new RangeError('Shared patch exceeds resource bounds.');
    }
  } else if (item.kind === 'result') {
    v2Keys(item, ['id', 'author', 'epoch', 'layerId', 'kind', 'asset', 'rect', 'mask', 'object', 'basedOnRevision']);
    const rect = v2Object(item.rect);
    v2Keys(rect, ['x', 'y', 'w', 'h']);
    if (
      !v2Hash(item.asset) ||
      (item.mask !== null && !v2Hash(item.mask)) ||
      !['x', 'y', 'w', 'h'].every((key) => Number.isSafeInteger(rect[key])) ||
      (rect.x as number) < 0 ||
      (rect.y as number) < 0 ||
      (rect.w as number) < 1 ||
      (rect.h as number) < 1 ||
      (rect.x as number) + (rect.w as number) > header.width ||
      (rect.y as number) + (rect.h as number) > header.height ||
      !Number.isSafeInteger(item.basedOnRevision) ||
      (item.basedOnRevision as number) < 1
    )
      throw new TypeError('Invalid immutable raster result.');
    validateLayerObject(item.object);
  } else throw new TypeError('Unsupported shared operation.');
  return item as DocumentV2Operation;
}
