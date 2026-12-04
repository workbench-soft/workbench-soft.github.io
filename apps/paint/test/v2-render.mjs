import { roots } from './v2-document.mjs';
export async function renderV2(service, f, doc, layerId, token = f.ownerToken) {
  const size = doc.getMap(roots.metadata).get('header'),
    entry = doc.getMap(roots.layers).get(layerId);
  const get = async (hash) =>
    new Uint8Array(await (await service.request(f.path + '/assets/' + hash, { token })).arrayBuffer());
  const pixels = entry.get('asset') ? await get(entry.get('asset')) : new Uint8Array(size.width * size.height * 4);
  for (const op of doc.getArray(roots.raster).toArray())
    if (op.layerId === layerId) {
      if (op.kind === 'patch') for (const run of op.patch.runs) pixels.set(run.rgba, run.start * 4);
      else {
        const rgba = await get(op.asset),
          mask = op.mask ? await get(op.mask) : null;
        for (let y = 0; y < op.rect.h; y++)
          for (let x = 0; x < op.rect.w; x++) {
            const i = y * op.rect.w + x;
            if (!mask || mask[i])
              pixels.set(rgba.subarray(i * 4, i * 4 + 4), ((y + op.rect.y) * size.width + x + op.rect.x) * 4);
          }
      }
    }
  return pixels;
}
