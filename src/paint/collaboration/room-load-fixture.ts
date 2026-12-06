import * as Y from 'yjs';
import { createSharedRasterDocument } from './shared-raster';
import { validateRoomDocument } from './room-load-document';
import type { PreparedRoom } from './room-project-types';

export const roomTestIdentity = { name: 'Painter', color: '#123456' };
export function appendRoomPixel(doc: Y.Doc, layerId: string, start: number, rgba = [255, 0, 0, 255]) {
  let update = new Uint8Array();
  const receive = (bytes: Uint8Array) => {
    update = new Uint8Array(bytes);
  };
  doc.on('update', receive);
  doc
    .getArray('paint:raster:v1')
    .push([{ layerId, patch: { pixelCount: 4, runs: [{ start, rgba: new Uint8Array(rgba) }] } }]);
  doc.off('update', receive);
  return update;
}
export function roomPixels(prepared: PreparedRoom) {
  const { header, layers } = validateRoomDocument(prepared.doc);
  const raster = createSharedRasterDocument(prepared.doc);
  try {
    return [
      ...raster.render(
        layers[0].id,
        prepared.readBase(layers[0].id, { x: 0, y: 0, w: header.width, h: header.height }),
      ),
    ];
  } finally {
    raster.destroy();
  }
}
