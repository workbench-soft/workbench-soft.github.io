import type { SharedCanvasDocument } from './editor-port';
import type { DocumentV2Snapshot } from './document-v2-read';
import type { DocumentV2Operation } from './document-v2-types';

export type ReadDocumentV2Asset = (digest: string, signal?: AbortSignal) => Promise<Uint8Array>;

// Assets are read sequentially, not accumulated in a second decoded document.
// Result bitmaps are authoritative: fonts or local AI never rerender peer output.
export async function replayDocumentV2(
  snapshot: DocumentV2Snapshot,
  readAsset: ReadDocumentV2Asset,
  signal?: AbortSignal,
): Promise<SharedCanvasDocument> {
  const { width, height } = snapshot.header;
  const pixels = width * height;
  const originalPixels = new Map<string, Uint8ClampedArray>();
  const read = async (digest: string) => {
    signal?.throwIfAborted();
    const ref = snapshot.assets.get(digest);
    if (!ref) throw new TypeError('Shared result refers to an unknown asset.');
    const bytes = await readAsset(digest, signal);
    signal?.throwIfAborted();
    if (!(bytes instanceof Uint8Array) || bytes.length !== ref.width * ref.height * (ref.kind === 'rgba' ? 4 : 1))
      throw new TypeError('Shared asset bytes have incorrect dimensions.');
    if (ref.kind === 'mask' && bytes.some((byte) => byte !== 0 && byte !== 255))
      throw new TypeError('Shared result mask must contain binary coverage.');
    return bytes;
  };
  const byLayer = new Map<string, DocumentV2Operation[]>();
  for (const operation of snapshot.operations) {
    let operations = byLayer.get(operation.layerId);
    if (!operations) byLayer.set(operation.layerId, (operations = []));
    operations.push(operation);
  }
  const layers: SharedCanvasDocument['layers'][number][] = [];
  for (const layer of snapshot.layers) {
    signal?.throwIfAborted();
    if (layer.deleted) continue;
    const rendered = layer.asset ? new Uint8ClampedArray(await read(layer.asset)) : new Uint8ClampedArray(pixels * 4);
    for (const operation of byLayer.get(layer.id) ?? []) {
      if (operation.kind === 'patch') {
        for (const run of operation.patch.runs) rendered.set(run.rgba, run.start * 4);
        continue;
      }
      const source = await read(operation.asset);
      const mask = operation.mask ? await read(operation.mask) : null;
      const { x, y, w, h } = operation.rect;
      for (let row = 0; row < h; row++)
        for (let column = 0; column < w; column++) {
          const sourcePixel = row * w + column;
          if (mask && mask[sourcePixel] === 0) continue;
          const target = ((y + row) * width + x + column) * 4;
          rendered.set(source.subarray(sourcePixel * 4, sourcePixel * 4 + 4), target);
        }
    }
    const object = snapshot.objects.get(layer.id) ?? null;
    const original = object?.originalRaster;
    if (original && !originalPixels.has(original.asset))
      originalPixels.set(original.asset, new Uint8ClampedArray(await read(original.asset)));
    const { deleted: _deleted, createdBy: _createdBy, object: _object, ...properties } = layer;
    layers.push({
      ...properties,
      pixels: rendered,
      object: structuredClone(object),
      ...(original ? { originalPixels: originalPixels.get(original.asset)! } : {}),
    });
  }
  signal?.throwIfAborted();
  return { documentVersion: 2, epoch: snapshot.epoch, width, height, layers };
}
