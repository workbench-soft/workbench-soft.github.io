import { rasterLimitText, validRasterSize } from './raster-limits.js';

const frameMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);

// Skip metadata segments without reading their payloads. The native decoder
// remains authoritative for malformed and uncommon JPEG containers.
export async function readJpegSize(file: Blob) {
  const signature = new DataView(await file.slice(0, 2).arrayBuffer());
  if (signature.byteLength !== 2 || signature.getUint16(0) !== 0xffd8) return;
  let offset = 2;
  for (let segment = 0; segment < 4096 && offset + 4 <= file.size; segment++) {
    const header = new DataView(await file.slice(offset, offset + 9).arrayBuffer());
    if (header.getUint8(0) !== 0xff) return;
    const marker = header.getUint8(1);
    if (marker === 0xff) {
      offset++;
      continue;
    }
    if (marker < 0xc0 || marker === 0xda || marker === 0xd9 || marker === 0xd8) return;
    const length = header.getUint16(2);
    if (length < 2 || offset + 2 + length > file.size) return;
    if (frameMarkers.has(marker)) {
      if (length < 8 || header.byteLength < 9) return;
      const height = header.getUint16(5);
      const width = header.getUint16(7);
      if (width && height) return { width, height };
      return;
    }
    offset += 2 + length;
  }
}

export async function assertJpegImportSize(file: Blob, maxPixels: number) {
  const size = await readJpegSize(file);
  if (size && !validRasterSize(size.width, size.height, maxPixels))
    throw Error('Image too large. Maximum ' + rasterLimitText(maxPixels) + '.');
}
